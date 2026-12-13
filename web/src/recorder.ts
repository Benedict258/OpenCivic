/** Records up to `maxMs` of microphone audio and returns it as a base64 data URL. Audio never leaves memory except
 * to be sent once for transcription. Speech is recorded in mono at a low bit rate (about 32 kbit/s), which keeps a
 * 30-second question to roughly 120 KB on a weak connection and well under the server's upload limit. */
export class Recorder {
  private media?: MediaRecorder;
  private chunks: Blob[] = [];
  private timer?: number;

  static supported(): boolean {
    return typeof window !== "undefined" && "MediaRecorder" in window && Boolean(navigator.mediaDevices?.getUserMedia);
  }

  async start(maxMs: number, onAutoStop: () => void): Promise<void> {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: { channelCount: 1, echoCancellation: true, noiseSuppression: true } });
    this.chunks = [];
    const type = ["audio/webm;codecs=opus", "audio/ogg;codecs=opus", "audio/mp4"].find((t) => MediaRecorder.isTypeSupported?.(t));
    try {
      this.media = new MediaRecorder(stream, { ...(type ? { mimeType: type } : {}), audioBitsPerSecond: 32_000 });
    } catch {
      this.media = new MediaRecorder(stream);
    }
    this.media.ondataavailable = (e) => e.data.size && this.chunks.push(e.data);
    this.media.start();
    this.timer = window.setTimeout(onAutoStop, maxMs);
  }

  stop(): Promise<string> {
    window.clearTimeout(this.timer);
    const media = this.media;
    return new Promise((resolve, reject) => {
      if (!media) return reject(new Error("not recording"));
      media.onstop = () => {
        media.stream.getTracks().forEach((t) => t.stop());
        const blob = new Blob(this.chunks, { type: media.mimeType || "audio/webm" });
        this.chunks = [];
        if (blob.size === 0) return reject(new Error("no audio recorded"));
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result));
        reader.onerror = () => reject(reader.error);
        reader.readAsDataURL(blob);
      };
      media.stop();
    });
  }
}
