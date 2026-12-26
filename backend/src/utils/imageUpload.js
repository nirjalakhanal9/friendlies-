import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { randomUUID } from 'node:crypto';
import { AppError } from './AppError.js';

export async function saveImageDataUrl(dataUrl) {
  if (typeof dataUrl !== 'string') throw new AppError('Please choose an image file',400);
  const match=dataUrl.match(/^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/=]+)$/);
  if(!match) throw new AppError('Only JPG, PNG and WebP images are allowed',400);
  const buffer=Buffer.from(match[2],'base64');
  if(!buffer.length || buffer.length>3*1024*1024) throw new AppError('Image must be smaller than 3 MB',400);
  const ext=({ 'image/jpeg':'jpg','image/png':'png','image/webp':'webp' })[match[1]];
  const directory=path.resolve('uploads');
  await mkdir(directory,{recursive:true});
  const filename=`${randomUUID()}.${ext}`;
  await writeFile(path.join(directory,filename),buffer,{flag:'wx'});
  return `/uploads/${filename}`;
}
