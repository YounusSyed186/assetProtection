from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware
import imagehash
from PIL import Image
import io
import cv2
import numpy as np
import os

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
def read_root():
    return {"status": "AI Service is running"}

@app.post("/hash/image")
async def hash_image(file: UploadFile = File(...)):
    try:
        contents = await file.read()
        image = Image.open(io.BytesIO(contents))
        # Generate perceptual hashes
        phash = str(imagehash.phash(image))
        dhash = str(imagehash.dhash(image))
        return {
            "phash": phash,
            "dhash": dhash
        }
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@app.post("/hash/video")
async def hash_video(file: UploadFile = File(...)):
    # This is a simplified version. For a real app, we'd save the video and process frames.
    # For now, we'll just simulate by returning a hash of the first frame.
    try:
        temp_path = f"temp_{file.filename}"
        with open(temp_path, "wb") as buffer:
            buffer.write(await file.read())
        
        cap = cv2.VideoCapture(temp_path)
        hashes = []
        frame_count = 0
        
        while cap.isOpened():
            ret, frame = cap.read()
            if not ret:
                break
            
            # Process one frame per second (assuming 30fps)
            if frame_count % 30 == 0:
                # Convert OpenCV BGR to PIL RGB
                img = Image.fromarray(cv2.cvtColor(frame, cv2.COLOR_BGR2RGB))
                hashes.append({
                    "frame": frame_count,
                    "hash": str(imagehash.phash(img))
                })
            
            frame_count += 1
            if len(hashes) > 10: # Limit for demo purposes
                break
                
        cap.release()
        os.remove(temp_path)
        
        return {"hashes": hashes}
    except Exception as e:
        if os.path.exists(temp_path):
            os.remove(temp_path)
        raise HTTPException(status_code=400, detail=str(e))

@app.post("/watermark")
async def watermark(file: UploadFile = File(...), text: str = "PROTECTED"):
    try:
        contents = await file.read()
        nparr = np.frombuffer(contents, np.uint8)
        img = cv2.imdecode(nparr, cv2.IMREAD_COLOR)
        
        # Add watermark
        height, width = img.shape[:2]
        font = cv2.FONT_HERSHEY_SIMPLEX
        font_scale = width / 1000.0
        thickness = int(2 * font_scale)
        color = (255, 255, 255) # White
        
        # Position at bottom right
        text_size = cv2.getTextSize(text, font, font_scale, thickness)[0]
        text_x = width - text_size[0] - 20
        text_y = height - 20
        
        # Semi-transparent overlay
        overlay = img.copy()
        cv2.putText(overlay, text, (text_x, text_y), font, font_scale, color, thickness, cv2.LINE_AA)
        cv2.addWeighted(overlay, 0.5, img, 0.5, 0, img)
        
        _, buffer = cv2.imencode(".jpg", img)
        return io.BytesIO(buffer).getvalue()
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))
