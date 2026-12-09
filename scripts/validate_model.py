"""Model + pipeline validation (development tool, not part of the app).

1. Prints the TFLite model's real input/output tensor specs.
2. Builds 224x224 JPEG test inputs (plus dark / blurry / non-leaf variants).
3. Classifies the float32 tensors produced by the app's JS preprocessing
   (scripts/js_preprocess.mts) with the reference TFLite interpreter and checks
   them against the ground-truth class in each file name.

usage: python validate_model.py prepare <model> test-images <workDir>
       python validate_model.py check   <model> <labels.json> <workDir>
"""
import sys, os, re, json, glob
import numpy as np
from PIL import Image, ImageFilter, ImageEnhance

def interp(model):
    import tensorflow as tf
    it = tf.lite.Interpreter(model_path=model); it.allocate_tensors(); return it

def prepare(model, samples, work):
    it = interp(model)
    for d in it.get_input_details(): print("INPUT ", d["name"], d["shape"].tolist(), d["dtype"].__name__)
    for d in it.get_output_details(): print("OUTPUT", d["name"], d["shape"].tolist(), d["dtype"].__name__)
    jdir = os.path.join(work, "jpeg"); os.makedirs(jdir, exist_ok=True)
    for p in sorted(glob.glob(os.path.join(samples, "*.jpg"))):
        name = os.path.basename(p)[:-4]
        im = Image.open(p).convert("RGB").resize((224, 224), Image.BILINEAR)
        im.save(os.path.join(jdir, name + ".jpg"), quality=100)
        if "Tomato___healthy" in name or "Apple___Apple_scab" in name:
            ImageEnhance.Brightness(im).enhance(0.25).save(os.path.join(jdir, "VARIANT-dark__" + name + ".jpg"), quality=100)
            im.filter(ImageFilter.GaussianBlur(4)).save(os.path.join(jdir, "VARIANT-blur__" + name + ".jpg"), quality=100)
    Image.new("RGB", (224, 224), (128, 128, 135)).save(os.path.join(jdir, "VARIANT-grey__wall.jpg"), quality=100)

def check(model, labels_path, work):
    labels = {l["index"]: l["rawLabel"] for l in json.load(open(labels_path))["labels"]}
    it = interp(model); i = it.get_input_details()[0]; o = it.get_output_details()[0]
    ok = n = 0
    for p in sorted(glob.glob(os.path.join(work, "tensors", "*.bin"))):
        name = os.path.basename(p)[:-4]
        x = np.fromfile(p, dtype=np.float32).reshape(1, 224, 224, 3)
        it.set_tensor(i["index"], x); it.invoke(); pr = it.get_tensor(o["index"])[0]
        k = int(pr.argmax()); pred = labels[k]
        if name.startswith("VARIANT"):
            print(f"  [variant] {name[:44]:44s} -> {pred[:38]:38s} {pr[k]*100:5.1f}%"); continue
        norm = lambda t: re.sub(r"[(),]", "", t)  # file names drop ( ) , from labels
        truth = name
        n += 1; ok += norm(pred) == norm(truth)
        print(f"  {'OK ' if norm(pred) == norm(truth) else 'BAD'} {truth[:40]:40s} -> {pred[:38]:38s} {pr[k]*100:5.1f}%  range=[{x.min():.3f},{x.max():.3f}]")
    print(f"JS-preprocessed accuracy: {ok}/{n}")
    sys.exit(0 if ok == n else 1)

if __name__ == "__main__":
    cmd, *a = sys.argv[1:]
    {"prepare": prepare, "check": check}[cmd](*a)
