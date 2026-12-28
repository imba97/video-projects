import { execFileSync } from 'node:child_process'
import { delimiter, join } from 'node:path'
import process from 'node:process'

// 官方推理库只提供 Python 接口，模型保持离线，复用同一份说话人特征。
const bridge = `
import json, sys, torch, numpy as np, soundfile as sf
from qwen_tts import Qwen3TTSModel
job = json.load(sys.stdin)
torch.manual_seed(42)
gpu = torch.cuda.is_available()
print(torch.cuda.get_device_name() if gpu else "CPU", flush=True)
model = Qwen3TTSModel.from_pretrained(
    "model", local_files_only=True, device_map="cuda:0" if gpu else "cpu",
    dtype=torch.float32, attn_implementation="sdpa")
with torch.inference_mode():
    prompt = model.create_voice_clone_prompt(ref_audio=job["sample"], ref_text=job["transcript"])
    clips = []
    for text in job["paragraphs"]:
        wavs, sr = model.generate_voice_clone(text=text, language="Chinese",
            voice_clone_prompt=prompt, max_new_tokens=max(100, len(text) * 8))
        wav = np.asarray(wavs[0]).reshape(-1)
        if not np.isfinite(wav).all() or np.max(np.abs(wav)) < 0.001:
            raise RuntimeError("Invalid model output")
        if clips:
            clips.append(np.zeros(round(sr * 0.22), dtype=np.float32))
        clips.append(wav)
        print("Generated %.2f s" % (len(wav) / sr), flush=True)
    sf.write(job["destination"], np.concatenate(clips), sr, subtype="PCM_16", format="WAV")
    if gpu:
        print("Peak GPU allocation %.0f MiB" % (torch.cuda.max_memory_allocated()/1048576))
`

export function interpreter(runtime: string) {
  return join(runtime, 'venv', process.platform === 'win32'
    ? 'Scripts/python.exe'
    : 'bin/python')
}

export function localVoice(runtime: string, sample: string, transcript: string, paragraphs: string[], destination: string) {
  const env = Object.fromEntries(Object.entries(process.env).filter(([key]) => !key.endsWith('_API_KEY')))
  execFileSync(interpreter(runtime), ['-X', 'utf8', '-c', bridge], {
    cwd: runtime,
    input: JSON.stringify({
      sample,
      transcript,
      paragraphs,
      destination,
    }),
    stdio: ['pipe', 'inherit', 'inherit'],
    windowsHide: true,
    env: {
      ...env,
      PATH: [
        join(runtime, 'sox-14.4.2'),
        process.env.PATH,
      ].join(delimiter),
      HF_HUB_OFFLINE: '1',
      HF_HOME: join(runtime, 'cache', 'hf'),
      HF_HUB_DISABLE_TELEMETRY: '1',
      NUMBA_CACHE_DIR: join(runtime, 'cache', 'numba'),
      PYTHONNOUSERSITE: '1',
    },
  })
}
