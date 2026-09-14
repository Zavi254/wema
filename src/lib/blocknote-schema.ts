import { BlockNoteSchema, defaultBlockSpecs } from '@blocknote/core';

// Excludes image/video/audio/file: their built-in embed tab accepts any URL
// (stored + rendered to every viewer — a tracking/content-injection vector),
// and their upload path bypasses Post.imageUrls' validation and 3-image cap.
// codeBlock/table are also dropped — no use case on this platform, and
// keeping the schema minimal shrinks S4-04's validation and PostCard's renderer.
// eslint-disable-next-line @typescript-eslint/no-unused-vars
const { audio, video, file, image, codeBlock, table, ...allowedBlockSpecs } = defaultBlockSpecs;

export const postEditorSchema = BlockNoteSchema.create({ blockSpecs: allowedBlockSpecs });
