import { NextResponse, type NextRequest } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import { generateUploadUrl } from '@/lib/storage';
import {
  IMAGE_EXTENSIONS,
  signedUrlRequestSchema,
  UPLOAD_PATH_PREFIXES,
} from '@/lib/validators/upload';

export async function POST(request: NextRequest) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const body = await request.json().catch(() => null);
  const parsed = signedUrlRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid content type' }, { status: 400 });
  }

  const { contentType, purpose } = parsed.data;
  const extension = IMAGE_EXTENSIONS[contentType];
  const key = `${UPLOAD_PATH_PREFIXES[purpose]}${user.id}/${crypto.randomUUID()}.${extension}`;

  const { uploadUrl, publicUrl } = await generateUploadUrl(key, contentType);

  return NextResponse.json({ uploadUrl, publicUrl });
}