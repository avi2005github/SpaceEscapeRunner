# 🚀 Space Escape Runner

A slick, fast-paced 2D vector space runner mobile game built with **React Native** and **Expo**. Navigate your ship through a hazardous asteroid belt, set new high scores, and dodge precise hitboxes using smooth native spring physics animations.

---

## 🎮 Features

* **Start Menu Navigation State:** A clean, stylized title screen to launch your ship or view your historical personal records.
* **Pixel-Perfect Physics Hitboxes:** Tweaked coordinate boundaries ensuring fair, close-shave maneuvers around obstacles.
* **Local Persistent Storage:** Uses `AsyncStorage` to save your all-time high score natively to the hardware disk so it survives app closures.
* **Smooth Animation Engine:** Implements React Native's `Animated.spring` physics for responsive, fluid horizontal ship steering.
* **Modern Sci-Fi Styling:** Crafted entirely via native view shapes and linear background color gradients.

---

## 🛠️ Tech Stack & Architecture

* **Framework:** React Native (Expo Workflow)
* **Language:** JavaScript (React Hooks: `useState`, `useEffect`, `useRef`)
* **Styling:** React Native StyleSheet Engine & `expo-linear-gradient`
* **Data Persistence:** `@react-native-async-storage/async-storage`

🚀 **Installation & Setup Guide**

Want to clone this repository and run the engine locally on your machine? Follow these quick steps:

 **1. Prerequisites**
Ensure you have [Node.js (LTS)](https://nodejs.org/) installed on your machine and the **Expo Go** app installed on your physical iOS or Android mobile device.

**2. Clone and Navigate**
```bash
git clone [https://github.com/YOUR_GITHUB_USERNAME/SpaceEscapeRunner.git](https://github.com/YOUR_GITHUB_USERNAME/SpaceEscapeRunner.git)
cd SpaceEscapeRunner

**3. Install Core Dependencies**
Download the project package builds by running: 

npm install

**4. Boot up the Development Server**
Fire up the local Metro Bundler server:

npx expo start

**5. Sync and Play**
Ensure your computer and smartphone are logged onto the same Wi-Fi network.

Scan the large terminal QR Code using your phone's native camera app (iOS) or via the Expo Go layout (Android).

Watch the engine bundle code to 100% and take flight!

🛸 **Game Operations Control**
PILOT LEFT / STEER LEFT Button: Moves the vehicle 45px to the left with an organic ease-out deceleration bounce.

PILOT RIGHT / STEER RIGHT Button: Moves the vehicle 45px to the right.

END RUN Button: Immediately terminates the current gameplay session loop and safe-routes back to the core deck dashboard terminal.