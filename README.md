# 🍽️ Food Calorie Classifier

An AI-powered web application that recognizes food images and provides instant calorie information. Built with Python (Flask) backend, React frontend, and a custom-trained deep learning model.

## 📋 Table of Contents

- [Features](#-features)
- [Prerequisites](#-prerequisites)
- [Project Structure](#-project-structure)
- [Installation Guide](#-installation-guide)
  - [Backend Setup](#backend-setup)
  - [Frontend Setup](#frontend-setup)
  - [Model Training (Optional)](#model-training-optional)
- [Usage](#-usage)
- [API Endpoints](#-api-endpoints)
- [Model Information](#-model-information)
- [Troubleshooting](#-troubleshooting)

## ✨ Features

- **AI Food Recognition**: Identifies 28 different food categories
- **Calorie Estimation**: Provides detailed nutrition information
- **Real-time Processing**: Instant results with confidence scores
- **Modern UI**: Clean, responsive web interface
- **Drag & Drop**: Easy image upload functionality
- **Backend Health Monitoring**: Real-time connection status


## 📁 Project Structure

```
Calorie/
├── frontend/                 # React frontend application
│   ├── src/
│   │   ├── components/      # React components
│   │   └── index.css        # Styling
│   ├── public/              # Static assets
│   └── package.json         # Frontend dependencies
├── food-101/                # Training dataset
├── train/                   # Training images
├── test/                    # Test images
├── working_backend.py       # Flask backend server
├── best_model_28class.keras # Best Trained model
├── model_trained_28class.keras # Final Trained model after all epochs
└── README.md               # This file
```

## 🚀 Installation Guide

### Backend Setup

1. **Create and activate Python virtual environment**
   ```bash
   # Create virtual environment
   python -m venv food_classifier_env
   
   # Activate virtual environment
   # On Windows:
   food_classifier_env\Scripts\activate
   # On macOS/Linux:
   source food_classifier_env/bin/activate
   ```

2. **Install Python dependencies**
   ```bash
   pip install flask flask-cors pillow tensorflow numpy pandas scikit-learn
   ```
#### Note: Select the venv created (here: food_classifier_env) as interpreter while working with food-101/model_training.ipynb


### Frontend Setup

1. **Navigate to frontend directory**
   ```bash
   cd frontend
   ```

2. **Install Node.js dependencies**
   ```bash
   npm install
   ```

### Model Training (Optional)

If you want to retrain the model or use the Jupyter notebook:

**Open the training notebook**
   - Navigate to `food-101/model_training.ipynb`
   - Run cells to train the model
   - The trained model will be saved as `best_model_28class.keras`

## 🎯 Usage

### Starting the Backend

1. **Activate virtual environment**
   ```bash
   # On Windows:
   food_classifier_env\Scripts\activate
   # On macOS/Linux:
   source food_classifier_env/bin/activate
   ```

2. **Start Flask server**
   ```bash
   python working_backend.py
   ```

3. **Verify backend is running**
   - Open browser to `http://localhost:5000/health`
   - Should return: `{"model_loaded": true, "status": "healthy"}`

### Starting the Frontend

1. **Open new terminal window**
   ```bash
   cd frontend
   ```

2. **Start development server**
   ```bash
   npm run dev
   ```

3. **Access the application**
   - Open browser to `http://localhost:3000`
   - The app should load with the food classifier interface

### Using the Application

1. **Upload an image**
   - Click the upload area or drag & drop an image
   - Supported formats: JPG, PNG, GIF

2. **View results**
   - The AI will identify the food
   - Display confidence percentage
   - Show nutrition information (calories, serving size)

## 🔌 API Endpoints

### Health Check
```
GET /health
Response: {"model_loaded": true, "status": "healthy"}
```

### Prediction
```
POST /predict
Content-Type: multipart/form-data
Body: file (image file)

Response: {
  "class_name": "donuts",
  "display_name": "Donuts", 
  "confidence": 0.864,
  "calories_per_serving": 250,
  "serving_size_g": 60,
  "calories_per_100g": 417
}
```

## 🤖 Model Information

### Supported Food Classes (28 total)
- apple_pie, bread_pudding, bruschetta, cheese_plate, cheesecake
- chocolate_cake, club_sandwich, cup_cakes, donuts, dumplings
- french_fries, fried_rice, garlic_bread, hamburger, hot_and_sour_soup
- hot_dog, ice_cream, lasagna, macaroni_and_cheese, macarons
- nachos, omelette, pancakes, pizza, samosa, spring_rolls
- tacos, waffles

### Model Architecture
- **Framework**: TensorFlow/Keras
- **Architecture**: Convolutional Neural Network (CNN)
- **Input**: 224x224 RGB images
- **Output**: 28-class classification with confidence scores

### Training Data
- **Dataset**: Food-101 (subset of 28 classes)
- **Training samples**: ~21,000 images
- **Test samples**: ~7,000 images
- **Data augmentation**: Rotation, zoom, flip

## 🔧 Troubleshooting

### Common Issues

1. **Backend won't start**
   ```bash
   # Check if port 5000 is in use
   netstat -ano | findstr :5000
   # Kill process if needed
   taskkill /PID <process_id> /F
   ```

2. **Model not loading**
   ```bash
   # Verify model file exists
   ls -la *.keras
   # Check file permissions
   chmod 644 *.keras
   ```

3. **Frontend can't connect to backend**
   - Ensure backend is running on `http://localhost:5000`
   - Check CORS settings in `working_backend.py`
   - Verify network connectivity

4. **Virtual environment issues**
   ```bash
   # Recreate virtual environment
   deactivate
   rmdir /s food_classifier_env
   python -m venv food_classifier_env
   food_classifier_env\Scripts\activate
   pip install -r requirements.txt
   ```

5. **Node.js dependencies issues**
   ```bash
   # Clear npm cache
   npm cache clean --force
   # Delete node_modules and reinstall
   rm -rf node_modules package-lock.json
   npm install
   ```

### Performance Optimization

1. **For faster model loading**
   - Use SSD storage
   - Ensure sufficient RAM (8GB+ recommended)
   - Close unnecessary applications

2. **For better image processing**
   - Use images under 5MB
   - JPG format recommended
   - Resize large images before upload

## 📝 Development Notes

### Adding New Food Classes

1. **Update the model**
   - Retrain with new classes
   - Update `CLASS_NAMES` in `working_backend.py`
   - Add calorie data to `CALORIE_DB`

2. **Update frontend**
   - Modify food grid in `SimpleFoodClassifier.jsx`
   - Test with new class images

## 🙏 Acknowledgments

- Food-101 dataset for training data
- TensorFlow/Keras for deep learning framework
- Flask for backend API
- React for frontend framework

---
