import { Request, Response } from 'express';
import prisma from '../lib/prisma';
import { addHashingJob } from '../jobs/hashing.queue';
import axios from 'axios';
import FormData from 'form-data';
import fs from 'fs';
import path from 'path';

const AI_SERVICE_URL = process.env.AI_SERVICE_URL || 'http://localhost:8000';

export const uploadAsset = async (req: Request, res: Response) => {
  try {
    const { title } = req.body;
    const userId = (req as any).userId;
    const file = req.file;

    if (!file) {
      return res.status(400).json({ message: 'No file uploaded' });
    }

    const type = file.mimetype.startsWith('video') ? 'video' : 'image';

    const asset = await prisma.asset.create({
      data: {
        title,
        type,
        path: file.filename,
        userId,
      },
    });

    // Add job to background queue for hashing and piracy check
    await addHashingJob(asset.id, file.path, type);

    res.status(201).json(asset);
  } catch (error) {
    console.error('Upload error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

export const getAssets = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).userId;
    const assets = await prisma.asset.findMany({
      where: { userId: userId as string },
      include: {
        fingerprints: true,
        alerts: true,
      },
      orderBy: { createdAt: 'desc' },
    });

    res.json(assets);
  } catch (error) {
    res.status(500).json({ message: 'Internal server error' });
  }
};

export const getAssetById = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const userId = (req as any).userId;

    const asset = await prisma.asset.findFirst({
      where: { id: id as string, userId: userId as string },
      include: {
        fingerprints: true,
        alerts: true,
      },
    });

    if (!asset) {
      return res.status(404).json({ message: 'Asset not found' });
    }

    res.json(asset);
  } catch (error) {
    res.status(500).json({ message: 'Internal server error' });
  }
};

export const viewWatermarkedAsset = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const userId = (req as any).userId;

    const asset: any = await prisma.asset.findFirst({
      where: { id: id as string, userId: userId as string },
      include: { user: true },
    });

    if (!asset) {
      return res.status(404).json({ message: 'Asset not found' });
    }

    const filePath = path.join(__dirname, '../../../uploads', asset.path);

    if (asset.type === 'image') {
      const formData = new FormData();
      formData.append('file', fs.createReadStream(filePath));
      formData.append('text', `${asset.user.name} | ${asset.user.email} | DocAuth Secure`);

      const response = await axios.post(`${AI_SERVICE_URL}/watermark`, formData, {
        headers: formData.getHeaders(),
        responseType: 'arraybuffer',
      });

      res.setHeader('Content-Type', 'image/jpeg');
      res.send(Buffer.from(response.data));
    } else {
      // For videos, we just serve normally for now (simulating video watermarking)
      res.sendFile(filePath);
    }
  } catch (error) {
    console.error('Watermark error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};
