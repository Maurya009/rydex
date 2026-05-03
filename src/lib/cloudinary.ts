import { writeFile } from 'fs/promises';
import path from 'path';

export default async function uploadOnCloudinary(file: Blob): Promise<string | null> {
  if (!file) return null;
  try {
    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    const filename = `upload_${Date.now()}.jpg`;
    const filepath = path.join(process.cwd(), 'public', 'uploads', filename);
    await writeFile(filepath, buffer);
    return `/uploads/${filename}`;
  } catch (error) {
    console.log("UPLOAD ERROR:", error);
    return null;
  }
}