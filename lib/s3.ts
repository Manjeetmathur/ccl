import {
  S3Client,
  PutObjectCommand,
  DeleteObjectCommand,
  GetObjectCommand,
} from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";

export function isS3Configured(): boolean {
  return Boolean(
    process.env.AWS_REGION &&
      process.env.AWS_ACCESS_KEY_ID &&
      process.env.AWS_SECRET_ACCESS_KEY &&
      process.env.AWS_S3_BUCKET
  );
}

function getS3Client(): S3Client {
  if (!isS3Configured()) {
    throw new Error("AWS S3 environment variables are not configured");
  }
  return new S3Client({
    region: process.env.AWS_REGION!,
    credentials: {
      accessKeyId: process.env.AWS_ACCESS_KEY_ID!,
      secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY!,
    },
  });
}

export async function uploadPdfToS3(
  buffer: Buffer,
  originalFileName: string
): Promise<{ key: string; url: string }> {
  const client = getS3Client();
  const bucket = process.env.AWS_S3_BUCKET!;
  const safeName = originalFileName
    .replace(/[^a-zA-Z0-9._-]/g, "_")
    .replace(/_+/g, "_");
  const key = `notices/${Date.now()}-${safeName}`;

  await client.send(
    new PutObjectCommand({
      Bucket: bucket,
      Key: key,
      Body: buffer,
      ContentType: "application/pdf",
      ContentDisposition: `inline; filename="${safeName}"`,
    })
  );

  const publicBase = process.env.AWS_S3_PUBLIC_BASE_URL?.replace(/\/+$/, "");
  const url = publicBase
    ? `${publicBase}/${key}`
    : `https://${bucket}.s3.${process.env.AWS_REGION}.amazonaws.com/${key}`;

  return { key, url };
}

export async function getPresignedPdfUrl(key: string): Promise<string> {
  const publicBase = process.env.AWS_S3_PUBLIC_BASE_URL?.replace(/\/+$/, "");
  if (publicBase) {
    return `${publicBase}/${key}`;
  }
  const client = getS3Client();
  const bucket = process.env.AWS_S3_BUCKET!;
  const command = new GetObjectCommand({
    Bucket: bucket,
    Key: key,
    ResponseContentType: "application/pdf",
    ResponseContentDisposition: "inline",
  });
  return getSignedUrl(client, command, { expiresIn: 900 });
}

export async function deletePdfFromS3(key: string): Promise<void> {
  if (!isS3Configured() || !key) return;
  const client = getS3Client();
  await client.send(
    new DeleteObjectCommand({
      Bucket: process.env.AWS_S3_BUCKET!,
      Key: key,
    })
  );
}
