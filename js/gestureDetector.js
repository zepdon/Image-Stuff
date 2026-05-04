/**
 * GestureDetector class handles MediaPipe Hands initialization and
 * analyzes landmarks to recognize specific gestures.
 */
class GestureDetector {
    constructor(videoElement, canvasElement, onGestureChange) {
        this.videoElement = videoElement;
        this.canvasElement = canvasElement;
        this.canvasCtx = canvasElement.getContext('2d');
        this.onGestureChange = onGestureChange;
        this.currentGesture = 'None';
        
        this.hands = new Hands({
            locateFile: (file) => {
                return `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${file}`;
            }
        });

        this.hands.setOptions({
            maxNumHands: 2,
            modelComplexity: 1,
            minDetectionConfidence: 0.5,
            minTrackingConfidence: 0.5
        });

        this.hands.onResults(this.processResults.bind(this));
    }

    /**
     * Main callback for MediaPipe Hands results
     */
    processResults(results) {
        // Prepare canvas
        this.canvasCtx.save();
        this.canvasCtx.clearRect(0, 0, this.canvasElement.width, this.canvasElement.height);
        
        // Draw the video frame
        this.canvasCtx.drawImage(results.image, 0, 0, this.canvasElement.width, this.canvasElement.height);

        let detectedGestures = [];

        if (results.multiHandLandmarks && results.multiHandLandmarks.length > 0) {
            results.multiHandLandmarks.forEach((landmarks, index) => {
                // Draw landmarks
                drawConnectors(this.canvasCtx, landmarks, HAND_CONNECTIONS, { color: '#00FF00', lineWidth: 5 });
                drawLandmarks(this.canvasCtx, landmarks, { color: '#FF0000', lineWidth: 2 });
                
                // Recognize gesture
                const gesture = this.analyzeLandmarks(landmarks);
                detectedGestures.push(gesture);
            });
        }
        
        this.updateGestures(detectedGestures);
        this.canvasCtx.restore();
    }

    /**
     * Determines the gesture based on landmark coordinates.
     */
    analyzeLandmarks(landmarks) {
        const isIndexUp = landmarks[8].y < landmarks[6].y;
        const isMiddleUp = landmarks[12].y < landmarks[10].y;
        const isRingUp = landmarks[16].y < landmarks[14].y;
        const isPinkyUp = landmarks[20].y < landmarks[18].y;
        
        const thumbTip = landmarks[4];
        const thumbBase = landmarks[2];
        const indexBase = landmarks[5];
        
        // Horizontal distance for thumb extension
        const isThumbExtended = Math.abs(thumbTip.x - indexBase.x) > 0.1;
        // Vertical check for thumbs up/down
        const isThumbUp = thumbTip.y < landmarks[3].y && thumbTip.y < landmarks[5].y;
        const isThumbDown = thumbTip.y > landmarks[3].y && thumbTip.y > landmarks[17].y;

        // 1. Open Palm: All fingers extended
        if (isIndexUp && isMiddleUp && isRingUp && isPinkyUp && isThumbExtended) {
            return 'Open Palm';
        }
        
        // 2. Pointing Up: Only index is extended
        if (isIndexUp && !isMiddleUp && !isRingUp && !isPinkyUp) {
            return 'Pointing Up';
        }
        
        // 3. Victory/Peace: Index and Middle extended
        if (isIndexUp && isMiddleUp && !isRingUp && !isPinkyUp) {
            return 'Victory';
        }

        // 4. Rock On: Index and Pinky extended
        if (isIndexUp && !isMiddleUp && !isRingUp && isPinkyUp) {
            return 'Rock On';
        }

        // 5. Thumbs Up (others folded)
        if (!isIndexUp && !isMiddleUp && !isRingUp && !isPinkyUp && isThumbUp) {
            return 'Thumbs Up';
        }

        // 6. Closed Fist: All fingers folded
        if (!isIndexUp && !isMiddleUp && !isRingUp && !isPinkyUp && !isThumbUp) {
            return 'Closed Fist';
        }

        return 'Unknown';
    }

    updateGestures(gestures) {
        // For simplicity in UI, we'll join the gestures if multiple hands are present
        const gestureString = gestures.length > 0 ? gestures.join(' + ') : 'None';
        if (gestureString !== this.currentGesture) {
            this.currentGesture = gestureString;
            this.onGestureChange(gestureString);
        }
    }

    async send(image) {
        await this.hands.send({ image });
    }
}