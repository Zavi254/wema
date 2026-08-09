import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';

const UPLOAD_EXPIRES_IN_SECONDS = 300;

function getS3Client() {
  return new S3Client({
    endpoint: process.env.DO_SPACES_ENDPOINT,
    region: 'eu-west-1',
    // Required for Supabase Storage's S3-compatible gateway (dev). DO
    // Spaces (launch) uses virtual-hosted-style addressing instead — this
    // will need to become false when DECISIONS.md's S11-00 migration swaps
    // the endpoint over.
    forcePathStyle: true,
    credentials: {
      accessKeyId: process.env.DO_SPACES_KEY!,
      secretAccessKey: process.env.DO_SPACES_SECRET!,
    },
  });
}

export async function generateUploadUrl(key: string, contentType: string) {
  const s3 = getS3Client();

  const command = new PutObjectCommand({
    Bucket: process.env.DO_SPACES_BUCKET,
    Key: key,
    ContentType: contentType,
  });

  const uploadUrl = await getSignedUrl(s3, command, {
    expiresIn: UPLOAD_EXPIRES_IN_SECONDS,
  });

  return {
    uploadUrl,
    publicUrl: `${process.env.DO_SPACES_CDN_URL}/${key}`,
  };
}