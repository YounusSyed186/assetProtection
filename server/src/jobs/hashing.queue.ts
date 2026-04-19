import { Queue } from 'bullmq';
import { redisConnection } from '../config/redis';

export const hashingQueue = new Queue('hashing', {
  connection: redisConnection,
});

export const addHashingJob = async (assetId: string, filePath: string, type: string) => {
  await hashingQueue.add('process-hash', { assetId, filePath, type });
};
