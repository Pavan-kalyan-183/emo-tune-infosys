import tensorflow as tf
from tensorflow.keras.models import Sequential
from tensorflow.keras.layers import Conv2D, MaxPooling2D, Flatten, Dense, Dropout, BatchNormalization
from tensorflow.keras.utils import image_dataset_from_directory
import os

# --- 1. Define Paths and Parameters ---
base_dir = os.path.abspath(os.path.join(os.path.dirname(__file__), 'data', 'raw'))
train_dir = os.path.join(base_dir, 'train')
test_dir = os.path.join(base_dir, 'test')

IMG_HEIGHT = 48
IMG_WIDTH = 48
BATCH_SIZE = 64

# --- 2. Load and Preprocess the Dataset ---
train_dataset = image_dataset_from_directory(
    train_dir,
    labels='inferred',
    label_mode='categorical',
    color_mode='grayscale',
    image_size=(IMG_HEIGHT, IMG_WIDTH),
    batch_size=BATCH_SIZE,
    shuffle=True
)

validation_dataset = image_dataset_from_directory(
    test_dir,
    labels='inferred',
    label_mode='categorical',
    color_mode='grayscale',
    image_size=(IMG_HEIGHT, IMG_WIDTH),
    batch_size=BATCH_SIZE,
    shuffle=False
)

print("Class names:", train_dataset.class_names)

# Normalize pixel values to be between 0 and 1
def normalize(image, label):
    image = tf.cast(image, tf.float32) / 255.0
    return image, label

train_dataset = train_dataset.map(normalize)
validation_dataset = validation_dataset.map(normalize)

# --- 3. Build the CNN Model ---
model = Sequential([
    tf.keras.Input(shape=(IMG_HEIGHT, IMG_WIDTH, 1)),
    
    Conv2D(32, (3, 3), activation='relu', padding='same'),
    BatchNormalization(),
    Conv2D(64, (3, 3), activation='relu', padding='same'),
    BatchNormalization(),
    MaxPooling2D(pool_size=(2, 2)),
    Dropout(0.25),

    Conv2D(128, (3, 3), activation='relu', padding='same'),
    BatchNormalization(),
    MaxPooling2D(pool_size=(2, 2)),
    Dropout(0.25),

    Flatten(),
    Dense(256, activation='relu'),
    BatchNormalization(),
    Dropout(0.5),
    
    Dense(7, activation='softmax')
])

# --- 4. Compile and Train the Model ---
model.compile(
    optimizer='adam',
    loss='categorical_crossentropy',
    metrics=['accuracy']
)

model.summary()

print("\n--- Starting Model Training ---")
history = model.fit(
    train_dataset,
    validation_data=validation_dataset,
    epochs=25
)
print("--- Model Training Finished ---\n")

# --- 5. Evaluate the Model ---
print("--- Evaluating Model on Test Data ---")
loss, accuracy = model.evaluate(validation_dataset)
print(f"Test Accuracy: {accuracy * 100:.2f}%")

# --- 6. Save the Trained Model ---
model.save('emotion_model.h5')
print("\nModel saved successfully as 'emotion_model.h5' in the 'ml' folder.")