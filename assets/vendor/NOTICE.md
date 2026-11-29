# Third-party model notice

`assets/vendor/u2netp.onnx` is the U²-Net-p salient-object segmentation model
(4.7 MB) republished by danielgatis/rembg from the official xuebinqin/U-2-Net
checkpoints.

- Source: https://huggingface.co/Heliosoph/u2net-onnx (pinned revision `7fc34dee`)
- SHA-256: `309c8469258dda742793dce0ebea8e6dd393174f89934733ecc8b14c76f4ddd8`
- License: Apache-2.0 (upstream xuebinqin/U-2-Net)
- Authors: Xuebin Qin, Zichen Zhang, Chenyang Huang, Masood Dehghan,
  Osmar R. Zaiane, Martin Jagersand — University of Alberta.
  "U²-Net: Going Deeper with Nested U-Structure for Salient Object Detection",
  Pattern Recognition 2020.

It is used only by the Remove background tool, locally in the browser. No image
is uploaded to any service.

`assets/vendor/realesr-general-x4v3.onnx` is the Real-ESRGAN compact x4
super-resolution model exported to ONNX.

- Source: https://huggingface.co/Heliosoph/realesrgan-onnx
  (base model: https://github.com/xinntao/Real-ESRGAN)
- SHA-256: `09b757accd747d7e423c1d352b3e8f23e77cc5742d04bae958d4eb8082b76fa4`
- License: BSD-3-Clause (upstream Real-ESRGAN)
- Authors: Xintao Wang, Liangbin Xie, Chao Dong, Ying Shan.

It is used only by the Upscale Image tool, locally in the browser.

`gifenc.esm.js` is gifenc 1.0.3 (https://github.com/mattdesl/gifenc, MIT license),
used by Convert from JPG → Animated GIF. The CDN copy is only a fallback.

`ort.all.min.js`, `ort-wasm-simd-threaded.{mjs,wasm}` and
`ort-wasm-simd-threaded.jsep.{mjs,wasm}` are ONNX Runtime Web 1.19.0
(https://cdn.jsdelivr.net/npm/onnxruntime-web@1.19.0/dist/, MIT license), used by
Remove background and Upscale Image.
