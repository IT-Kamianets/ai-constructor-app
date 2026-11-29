import { computed, DestroyRef, effect, inject, Service, signal } from '@angular/core';
import type { CollectionReference, DocumentData, Timestamp } from 'firebase/firestore';
import { environment } from '../../../environments/environment';
import { AgentService } from '../agent/agent.service';
import { AuthService } from '../auth/auth.service';
import { getDb } from '../auth/firebase';
import type { Project } from './project.interface';
import { cleanProjectName } from './project.utils';

/**
 * The signed-in user's projects for the connected agent, live from Firestore. Writes go straight to
 * Firestore; the list updates from the snapshot listener, so other devices see changes as well.
 */
@Service()
export class ProjectsService {
	private readonly _auth = inject(AuthService);
	private readonly _agent = inject(AgentService);
	private readonly _projects = signal<Project[] | null>(null);
	private _unsubscribe: (() => void) | null = null;

	/** null while the first snapshot loads. */
	readonly projects = this._projects.asReadonly();
	readonly error = signal('');
	readonly byId = computed(
		() => new Map((this._projects() ?? []).map((project) => [project.id, project])),
	);

	constructor() {
		effect(() => {
			const uid = this._auth.account()?.uid;
			const agentUrl = this._agent.url();

			void this._listen(uid, agentUrl);
		});
		inject(DestroyRef).onDestroy(() => this._unsubscribe?.());
	}

	/** The project that holds a session, if any. */
	projectOf(sessionId: string): Project | undefined {
		return (this._projects() ?? []).find((project) => project.sessionIds.includes(sessionId));
	}

	/** Creates a project for the connected agent and returns its id. */
	async create(name: string, sessionIds: string[] = []): Promise<string> {
		const clean = this._name(name);
		const [{ addDoc, serverTimestamp }, collection] = await Promise.all([
			import('firebase/firestore'),
			this._collection(),
		]);
		const ref = await addDoc(collection, {
			name: clean,
			agentUrl: this._requireAgentUrl(),
			sessionIds,
			createdAt: serverTimestamp(),
			updatedAt: serverTimestamp(),
		});

		return ref.id;
	}

	async rename(projectId: string, name: string): Promise<void> {
		const clean = this._name(name);
		const [{ doc, serverTimestamp, updateDoc }, collection] = await Promise.all([
			import('firebase/firestore'),
			this._collection(),
		]);

		await updateDoc(doc(collection, projectId), { name: clean, updatedAt: serverTimestamp() });
	}

	/** Removes the project only; its sessions stay on the agent and show as not in a project. */
	async remove(projectId: string): Promise<void> {
		const [{ deleteDoc, doc }, collection] = await Promise.all([
			import('firebase/firestore'),
			this._collection(),
		]);

		await deleteDoc(doc(collection, projectId));
	}

	/** Puts a session into a project (null: into no project), taking it out of any other. */
	async moveSession(sessionId: string, projectId: string | null): Promise<void> {
		const [{ arrayRemove, arrayUnion, doc, serverTimestamp, writeBatch }, collection, db] =
			await Promise.all([import('firebase/firestore'), this._collection(), getDb()]);
		const batch = writeBatch(db);

		for (const project of this._projects() ?? []) {
			if (project.id !== projectId && project.sessionIds.includes(sessionId)) {
				batch.update(doc(collection, project.id), {
					sessionIds: arrayRemove(sessionId),
					updatedAt: serverTimestamp(),
				});
			}
		}

		if (projectId) {
			batch.update(doc(collection, projectId), {
				sessionIds: arrayUnion(sessionId),
				updatedAt: serverTimestamp(),
			});
		}

		await batch.commit();
	}

	private async _listen(uid: string | undefined, agentUrl: string | null) {
		this._unsubscribe?.();
		this._unsubscribe = null;
		this._projects.set(null);
		this.error.set('');

		if (!uid || !agentUrl) {
			return;
		}

		const [{ onSnapshot, query, where }, collection] = await Promise.all([
			import('firebase/firestore'),
			this._collection(uid),
		]);

		// The user or agent changed while the SDK loaded: a newer call owns the listener.
		if (uid !== this._auth.account()?.uid || agentUrl !== this._agent.url()) {
			return;
		}

		this._unsubscribe = onSnapshot(
			query(collection, where('agentUrl', '==', agentUrl)),
			(snapshot) => {
				this._projects.set(snapshot.docs.map((item) => _toProject(item.id, item.data())));
			},
			(error) => {
				console.error(error);
				this.error.set('Projects could not be loaded. Check the connection and reload.');
				this._projects.set([]);
			},
		);
	}

	private async _collection(uid = this._auth.account()?.uid): Promise<CollectionReference> {
		if (!uid) {
			throw new Error('Sign in to work with projects.');
		}

		const [{ collection }, db] = await Promise.all([import('firebase/firestore'), getDb()]);

		return collection(db, 'agentApps', environment.appId, 'users', uid, 'projects');
	}

	private _requireAgentUrl(): string {
		const url = this._agent.url();

		if (!url) {
			throw new Error('Connect to an agent first.');
		}

		return url;
	}

	private _name(name: string): string {
		const clean = cleanProjectName(name);

		if (!clean) {
			throw new Error('Give the project a name of up to 80 characters.');
		}

		return clean;
	}
}

function _toProject(id: string, data: DocumentData): Project {
	return {
		id,
		name: typeof data['name'] === 'string' ? data['name'] : '',
		agentUrl: typeof data['agentUrl'] === 'string' ? data['agentUrl'] : '',
		sessionIds: Array.isArray(data['sessionIds'])
			? data['sessionIds'].filter((item): item is string => typeof item === 'string')
			: [],
		createdAt: _date(data['createdAt']),
		updatedAt: _date(data['updatedAt']),
	};
}

function _date(value: unknown): Date | null {
	return value && typeof (value as Timestamp).toDate === 'function'
		? (value as Timestamp).toDate()
		: null;
}
