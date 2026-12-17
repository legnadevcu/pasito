import type { DataRepository } from './DataRepository';
import { LocalRepository } from './LocalRepository';

export const repository: DataRepository = new LocalRepository();
