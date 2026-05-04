/**
 * Main application logic
 */
const videoElement = document.getElementById('input-video');
const canvasElement = document.getElementById('output-canvas');
const gestureLabel = document.getElementById('gesture-label');
const gestureImage = document.getElementById('gesture-image');
const statusText = document.getElementById('status-text');

// Mapping individual gestures to Unsplash images
const gestureImages = {
    'Open Palm': 'https://images.unsplash.com/photo-1493246507139-91e8bef99c02?auto=format&fit=crop&q=80&w=400&h=400',
    'Closed Fist': 'https://images.unsplash.com/photo-1449156001533-cb39c85e24ac?auto=format&fit=crop&q=80&w=400&h=400',
    'Pointing Up': 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&q=80&w=400&h=400',
    'Victory': 'https://images.unsplash.com/photo-1490730141103-6cac27aaab94?auto=format&fit=crop&q=80&w=400&h=400', // Happy/Sunset
    'Rock On': 'https://images.unsplash.com/photo-1498038432885-c6f3f1b912ee?auto=format&fit=crop&q=80&w=400&h=400', // Music/Concert
    'Thumbs Up': 'https://images.unsplash.com/photo-1522071823942-42c264e9c566?auto=format&fit=crop&q=80&w=400&h=400', // People/Success
    'None': 'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&q=80&w=400&h=400',
    'Unknown': 'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&q=80&w=400&h=400'
};

/**
 * Handle gesture updates from the detector
 */
function handleGestureChange(gestureString) {
    console.log('Detected Gestures:', gestureString);
    
    // Update label
    gestureLabel.textContent = gestureString;
    
    // For the image, we take the first gesture if multiple hands are present
    const primaryGesture = gestureString.split(' + ')[0];
    
    // Update image
    if (gestureImages[primaryGesture]) {
        gestureImage.style.opacity = '0.5';
        setTimeout(() => {
            gestureImage.src = gestureImages[primaryGesture];
            gestureImage.style.opacity = '1';
        }, 100);
    }
}

// Initialize the detector
const detector = new GestureDetector(videoElement, canvasElement, handleGestureChange);

/**
 * Initialize the webcam and start the detection loop
 */
async function startApp() {
    try {
        const camera = new Camera(videoElement, {
            onFrame: async () => {
                if (canvasElement.width !== videoElement.videoWidth) {
                    canvasElement.width = videoElement.videoWidth;
                    canvasElement.height = videoElement.videoHeight;
                }
                await detector.send(videoElement);
            },
            width: 1280,
            height: 720
        });

        await camera.start();
        statusText.textContent = 'Model Ready. Show one or two hands!';
    } catch (error) {
        console.error('Error starting camera:', error);
        statusText.textContent = 'Error: Could not access webcam.';
    }
}

// Start the app
startApp();