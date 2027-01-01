# -*- coding: utf-8 -*-
"""截取 assets/12-掺杂/3d 各场景静帧 PNG + 锚点 JSON（供 compose3d.py 定位标注）。

用法：
  python shot.py                 # 截全部场景到 out/，锚点写到 out/anchors.json
  python shot.py beam            # 只截 beam
  python shot.py beam "cam=1,5,4&look=0,1,0"   # 临时机位调试
"""
import json, os, re, subprocess, sys, time, shutil
import urllib.request

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, "out")
os.makedirs(OUT, exist_ok=True)
EDGE = r"C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe"
PORT = 8791
W, H = 1600, 1000

SCENES = ["implanter", "beam", "end", "lattice", "rtp"]

def serve():
    try:
        urllib.request.urlopen("http://127.0.0.1:%d/index.html" % PORT, timeout=1).read(10)
        return None
    except Exception:
        p = subprocess.Popen([sys.executable, "-m", "http.server", str(PORT), "--bind", "127.0.0.1"],
                             cwd=HERE, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        for _ in range(30):
            time.sleep(0.2)
            try:
                urllib.request.urlopen("http://127.0.0.1:%d/index.html" % PORT, timeout=1).read(10)
                break
            except Exception:
                pass
        return p

def shot(scene, extra=""):
    url = "http://127.0.0.1:%d/index.html?s=%s&shot=1%s" % (PORT, scene, ("&" + extra) if extra else "")
    png = os.path.join(OUT, scene + ".png")
    if os.path.exists(png):
        os.remove(png)
    common = [EDGE, "--headless=new", "--disable-gpu", "--hide-scrollbars", "--force-device-scale-factor=1",
              "--window-size=%d,%d" % (W, H), "--use-angle=swiftshader", "--enable-unsafe-swiftshader",
              "--virtual-time-budget=12000"]
    subprocess.run(common + ["--screenshot=" + png.replace("\\", "/"), url],
                   stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, timeout=180)
    anchors = {}
    try:
        r = subprocess.run(common + ["--dump-dom", url], stdout=subprocess.PIPE, stderr=subprocess.DEVNULL, timeout=180)
        dom = r.stdout.decode("utf-8", "ignore")
        m = re.search(r'<pre id="anchors"[^>]*>(\{.*?\})</pre>', dom, re.S)
        if m:
            anchors = json.loads(m.group(1).replace("&quot;", '"'))
        else:
            print("  (no anchors found in dom; len=%d)" % len(dom))
    except Exception as e:
        print("  anchors err:", e)
    ok = os.path.exists(png) and os.path.getsize(png) > 20000
    print("%-10s %s  %s  anchors=%d" % (scene, "OK " if ok else "FAIL", ("%d KB" % (os.path.getsize(png)//1024)) if os.path.exists(png) else "-", len(anchors)))
    return anchors

if __name__ == "__main__":
    args = sys.argv[1:]
    extra = ""
    if len(args) >= 2 and ("=" in args[1]):
        extra = args[1]
    names = [a for a in args if a in SCENES] or SCENES
    srv = serve()
    apath = os.path.join(OUT, "anchors.json")
    allA = json.load(open(apath, encoding="utf-8")) if os.path.exists(apath) else {}
    try:
        for s in names:
            a = shot(s, extra)
            if a:
                allA[s] = a
        json.dump(allA, open(apath, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
        print("anchors ->", apath)
    finally:
        if srv: srv.terminate()
