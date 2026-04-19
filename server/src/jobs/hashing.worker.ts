import { Worker, Job } from 'bullmq';
import { redisConnection } from '../config/redis';
import prisma from '../lib/prisma';
import axios from 'axios';
import FormData from 'form-data';
import fs from 'fs';

const AI_SERVICE_URL = process.env.AI_SERVICE_URL || 'http://localhost:8000';

const hashingWorker = new Worker(
  'hashing',
  async (job: Job) => {
    const { assetId, filePath, type } = job.data;
    console.log(`Processing hashing for asset ${assetId}...`);

    try {
      if (type === 'image') {
        const formData = new FormData();
        formData.append('file', fs.createReadStream(filePath));

        const response = await axios.post(`${AI_SERVICE_URL}/hash/image`, formData, {
          headers: formData.getHeaders(),
        });

        const { phash } = response.data;

        // Save fingerprint
        await prisma.fingerprint.create({
          data: {
            hash: phash,
            assetId,
          },
        });

        // Simple Piracy Check: Look for other assets with same or similar hash
        // For pHash, similarity is often calculated using Hamming distance.
        // Here we'll just check for exact matches for simplicity in demo.
        const matches = await prisma.fingerprint.findMany({
          where: {
            hash: phash,
            assetId: { not: assetId },
          },
          include: { asset: true },
        });

        if (matches.length > 0) {
          for (const match of matches) {
            await prisma.alert.create({
              data: {
                assetId,
                similarity: 100,
                sourceUrl: `Internal Match: ${match.asset.title}`,
              },
            });
          }
        }
      } else if (type === 'video') {
        const formData = new FormData();
        formData.append('file', fs.createReadStream(filePath));

        const response = await axios.post(`${AI_SERVICE_URL}/hash/video`, formData, {
          headers: formData.getHeaders(),
        });

        const { hashes } = response.data;

        for (const h of hashes) {
          await prisma.fingerprint.create({
            data: {
              hash: h.hash,
              assetId,
              frame: h.frame,
            },
          });
        }
        
        // Piracy check for video (simplified)
        const firstHash = hashes[0]?.hash;
        if (firstHash) {
          const matches = await prisma.fingerprint.findMany({
            where: {
              hash: firstHash,
              assetId: { not: assetId },
            },
            include: { asset: true },
          });
          
          if (matches.length > 0) {
             await prisma.alert.create({
              data: {
                assetId,
                similarity: 90,
                sourceUrl: `Video Match Detected`,
              },
            });
          }
        }
      }
    } catch (error) {
      console.error(`Error hashing asset ${assetId}:`, error);
      throw error;
    }
  },
  { connection: redisConnection }
);

export default hashingWorker;
