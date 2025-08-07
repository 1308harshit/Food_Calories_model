#!/usr/bin/env python3
"""
Minimal working backend for food classification
"""

from flask import Flask, request, jsonify
from flask_cors import CORS
import tensorflow as tf
import numpy as np
from PIL import Image
import io

app = Flask(__name__)
CORS(app)

# Your 28 food classes
CLASS_NAMES = [
    'apple_pie', 'bread_pudding', 'bruschetta', 'cheese_plate', 'cheesecake', 
    'chocolate_cake', 'club_sandwich', 'cup_cakes', 'donuts', 'dumplings', 
    'french_fries', 'fried_rice', 'garlic_bread', 'hamburger', 'hot_and_sour_soup', 
    'hot_dog', 'ice_cream', 'lasagna', 'macaroni_and_cheese', 'macarons', 
    'nachos', 'omelette', 'pancakes', 'pizza', 'samosa', 'spring_rolls', 
    'tacos', 'waffles'
]

# Calorie database
CALORIE_DB = {
    'apple_pie': {'calories_per_serving': 300, 'serving_size_g': 100, 'calories_per_100g': 300},
    'bread_pudding': {'calories_per_serving': 250, 'serving_size_g': 100, 'calories_per_100g': 250},
    'bruschetta': {'calories_per_serving': 150, 'serving_size_g': 100, 'calories_per_100g': 150},
    'cheese_plate': {'calories_per_serving': 350, 'serving_size_g': 100, 'calories_per_100g': 350},
    'cheesecake': {'calories_per_serving': 400, 'serving_size_g': 100, 'calories_per_100g': 400},
    'chocolate_cake': {'calories_per_serving': 450, 'serving_size_g': 100, 'calories_per_100g': 450},
    'club_sandwich': {'calories_per_serving': 500, 'serving_size_g': 200, 'calories_per_100g': 250},
    'cup_cakes': {'calories_per_serving': 200, 'serving_size_g': 50, 'calories_per_100g': 400},
    'donuts': {'calories_per_serving': 250, 'serving_size_g': 60, 'calories_per_100g': 417},
    'dumplings': {'calories_per_serving': 200, 'serving_size_g': 100, 'calories_per_100g': 200},
    'french_fries': {'calories_per_serving': 300, 'serving_size_g': 100, 'calories_per_100g': 300},
    'fried_rice': {'calories_per_serving': 250, 'serving_size_g': 100, 'calories_per_100g': 250},
    'garlic_bread': {'calories_per_serving': 200, 'serving_size_g': 50, 'calories_per_100g': 400},
    'hamburger': {'calories_per_serving': 600, 'serving_size_g': 200, 'calories_per_100g': 300},
    'hot_and_sour_soup': {'calories_per_serving': 150, 'serving_size_g': 250, 'calories_per_100g': 60},
    'hot_dog': {'calories_per_serving': 300, 'serving_size_g': 100, 'calories_per_100g': 300},
    'ice_cream': {'calories_per_serving': 200, 'serving_size_g': 100, 'calories_per_100g': 200},
    'lasagna': {'calories_per_serving': 350, 'serving_size_g': 150, 'calories_per_100g': 233},
    'macaroni_and_cheese': {'calories_per_serving': 300, 'serving_size_g': 150, 'calories_per_100g': 200},
    'macarons': {'calories_per_serving': 100, 'serving_size_g': 20, 'calories_per_100g': 500},
    'nachos': {'calories_per_serving': 400, 'serving_size_g': 150, 'calories_per_100g': 267},
    'omelette': {'calories_per_serving': 250, 'serving_size_g': 150, 'calories_per_100g': 167},
    'pancakes': {'calories_per_serving': 200, 'serving_size_g': 100, 'calories_per_100g': 200},
    'pizza': {'calories_per_serving': 300, 'serving_size_g': 100, 'calories_per_100g': 300},
    'samosa': {'calories_per_serving': 250, 'serving_size_g': 80, 'calories_per_100g': 313},
    'spring_rolls': {'calories_per_serving': 150, 'serving_size_g': 50, 'calories_per_100g': 300},
    'tacos': {'calories_per_serving': 200, 'serving_size_g': 100, 'calories_per_100g': 200},
    'waffles': {'calories_per_serving': 250, 'serving_size_g': 100, 'calories_per_100g': 250}
}

# Global model variable
model = None

def load_model():
    """Load the trained model"""
    global model
    try:
        print("Loading model...")
        model = tf.keras.models.load_model('best_model_28class.keras')
        print("Model loaded successfully!")
        return True
    except Exception as e:
        print(f"Error loading model: {e}")
        return False

def preprocess_image(image_bytes):
    """Preprocess image for model prediction"""
    try:
        # Load image from bytes
        image = Image.open(io.BytesIO(image_bytes))
        
        # Convert to RGB if necessary
        if image.mode != 'RGB':
            image = image.convert('RGB')
        
        # Resize to model input size
        image = image.resize((224, 224))
        
        # Convert to numpy array and normalize
        image_array = np.array(image)
        image_array = image_array.astype('float32') / 255.0
        
        # Add batch dimension
        image_array = np.expand_dims(image_array, axis=0)
        
        return image_array
        
    except Exception as e:
        print(f"Error preprocessing image: {e}")
        raise

@app.route('/predict', methods=['POST'])
def predict():
    """Predict food class and calories from uploaded image"""
    if model is None:
        return jsonify({'error': 'Model not loaded'}), 500
    
    try:
        # Get image file from request
        if 'file' not in request.files:
            return jsonify({'error': 'No file provided'}), 400
        
        file = request.files['file']
        if file.filename == '':
            return jsonify({'error': 'No file selected'}), 400
        
        # Read image bytes
        image_bytes = file.read()
        
        # Preprocess image
        processed_image = preprocess_image(image_bytes)
        
        # Make prediction
        predictions = model.predict(processed_image, verbose=0)
        
        # Get top prediction
        prediction_array = predictions[0]
        max_index = np.argmax(prediction_array)
        confidence = float(prediction_array[max_index])
        food_name = CLASS_NAMES[max_index]
        
        # Get calorie information
        calorie_info = CALORIE_DB.get(food_name, {
            'calories_per_serving': 0,
            'serving_size_g': 0,
            'calories_per_100g': 0
        })
        
        # Create response
        result = {
            'food_name': food_name,
            'display_name': food_name.replace('_', ' ').title(),
            'confidence': confidence,
            'calories_per_serving': calorie_info['calories_per_serving'],
            'serving_size_g': calorie_info['serving_size_g'],
            'calories_per_100g': calorie_info['calories_per_100g']
        }
        
        return jsonify(result)
        
    except Exception as e:
        print(f"Error during prediction: {e}")
        return jsonify({'error': f'Prediction failed: {str(e)}'}), 500

@app.route('/health', methods=['GET'])
def health():
    """Health check endpoint"""
    return jsonify({
        'status': 'healthy',
        'model_loaded': model is not None,
        'available_classes': len(CLASS_NAMES)
    })

if __name__ == '__main__':
    # Load model on startup
    if load_model():
        print("Starting Flask server...")
        app.run(host='0.0.0.0', port=5000, debug=True)
    else:
        print("Failed to load model. Exiting.")

