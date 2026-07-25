import { Attachment } from '../types';

export async function processUploadedFile(file: File): Promise<Attachment> {
  const fileTypeCategory = getFileTypeCategory(file);

  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = async (e) => {
      const result = e.target?.result as string;

      let extractedText: string | undefined = undefined;

      // If text or code file, read as text too
      if (
        file.type.startsWith('text/') ||
        file.name.endsWith('.txt') ||
        file.name.endsWith('.csv') ||
        file.name.endsWith('.json') ||
        file.name.endsWith('.md') ||
        file.name.endsWith('.py') ||
        file.name.endsWith('.js') ||
        file.name.endsWith('.ts') ||
        file.name.endsWith('.html') ||
        file.name.endsWith('.css')
      ) {
        try {
          const textReader = new FileReader();
          textReader.onload = (te) => {
            extractedText = (te.target?.result as string) || '';
            resolve({
              id: 'att_' + Date.now() + '_' + Math.random().toString(36).substr(2, 4),
              name: file.name,
              type: fileTypeCategory,
              size: file.size,
              mimeType: file.type || 'text/plain',
              dataUrl: result,
              extractedText,
            });
          };
          textReader.readAsText(file);
          return;
        } catch {
          // fallback
        }
      }

      resolve({
        id: 'att_' + Date.now() + '_' + Math.random().toString(36).substr(2, 4),
        name: file.name,
        type: fileTypeCategory,
        size: file.size,
        mimeType: file.type || getFallbackMimeType(file.name),
        dataUrl: result,
        extractedText,
      });
    };

    reader.onerror = () => reject(new Error('Failed to read file: ' + file.name));

    // Read all files as DataURL (base64) so it can be sent to Gemini server
    reader.readAsDataURL(file);
  });
}

function getFileTypeCategory(file: File): Attachment['type'] {
  const name = file.name.toLowerCase();
  if (file.type.startsWith('image/')) return 'image';
  if (file.type === 'application/pdf' || name.endsWith('.pdf')) return 'pdf';
  if (name.endsWith('.docx') || name.endsWith('.doc')) return 'docx';
  if (name.endsWith('.txt') || name.endsWith('.md')) return 'txt';
  if (name.endsWith('.csv')) return 'csv';
  if (name.endsWith('.xlsx') || name.endsWith('.xls')) return 'xlsx';
  if (name.endsWith('.pptx') || name.endsWith('.ppt')) return 'pptx';
  return 'other';
}

function getFallbackMimeType(filename: string): string {
  const ext = filename.toLowerCase().split('.').pop();
  switch (ext) {
    case 'pdf': return 'application/pdf';
    case 'docx': return 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';
    case 'xlsx': return 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
    case 'pptx': return 'application/vnd.openxmlformats-officedocument.presentationml.presentation';
    case 'txt': return 'text/plain';
    case 'csv': return 'text/csv';
    case 'png': return 'image/png';
    case 'jpg':
    case 'jpeg': return 'image/jpeg';
    case 'webp': return 'image/webp';
    default: return 'application/octet-stream';
  }
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return bytes + ' B';
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
  return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
}
