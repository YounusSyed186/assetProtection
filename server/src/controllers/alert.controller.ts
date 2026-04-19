import { Request, Response } from 'express';
import prisma from '../lib/prisma';
import PDFDocument from 'pdfkit';

export const getAlerts = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).userId;
    const alerts = await prisma.alert.findMany({
      where: { asset: { userId } },
      include: { asset: true },
      orderBy: { createdAt: 'desc' },
    });
    res.json(alerts);
  } catch (error) {
    res.status(500).json({ message: 'Internal server error' });
  }
};

export const simulatePiracy = async (req: Request, res: Response) => {
  try {
    const { assetId, sourceUrl, similarity } = req.body;
    
    const alert = await prisma.alert.create({
      data: {
        assetId,
        sourceUrl: sourceUrl || 'https://torrent-leak-example.com/download',
        similarity: similarity || 98.5,
      },
    });

    res.status(201).json(alert);
  } catch (error) {
    res.status(500).json({ message: 'Internal server error' });
  }
};

export const getDMCA = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const alert: any = await prisma.alert.findUnique({
      where: { id: id as string },
      include: { asset: { include: { user: true } } },
    });

    if (!alert) {
      return res.status(404).json({ message: 'Alert not found' });
    }

    const doc = new PDFDocument();
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename=DMCA_${id}.pdf`);
    doc.pipe(res);

    // DMCA Template
    doc.fontSize(20).text('DMCA Takedown Notice', { align: 'center' });
    doc.moveDown();
    doc.fontSize(12).text(`Date: ${new Date().toLocaleDateString()}`);
    doc.moveDown();
    doc.text('To Whom It May Concern,');
    doc.moveDown();
    doc.text(`I, ${alert.asset.user.name}, am the exclusive copyright owner of the following digital asset:`);
    doc.moveDown();
    doc.font('Helvetica-Bold').text(`Asset Title: ${alert.asset.title}`);
    doc.text(`Asset ID: ${alert.asset.id}`);
    doc.moveDown();
    doc.font('Helvetica').text('It has come to my attention that the above-referenced work is being used without authorization at the following location:');
    doc.moveDown();
    doc.font('Helvetica-Bold').text(`Infringing URL: ${alert.sourceUrl}`);
    doc.moveDown();
    doc.font('Helvetica').text(`Our DocAuth AI system has detected a ${alert.similarity}% match between our protected fingerprint and the infringing content.`);
    doc.moveDown();
    doc.text('I have a good faith belief that use of the material in the manner complained of is not authorized by the copyright owner, its agent, or the law.');
    doc.moveDown();
    doc.text('The information in this notification is accurate, and under penalty of perjury, I am the owner of the exclusive right that is allegedly infringed.');
    doc.moveDown();
    doc.text('Sincerely,');
    doc.moveDown();
    doc.font('Helvetica-Bold').text(alert.asset.user.name);
    doc.text(alert.asset.user.email);

    doc.end();
  } catch (error) {
    console.error('DMCA error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};
