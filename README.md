# 🧬 3D DICOM Segmentation Viewer

A high-performance, web-based 3D viewer for DICOM Segmentation (SEG) files. This application allows users to visualize complex medical segmentations in a 3D environment, manage segment visibility, and export specific regions as STL files.

![Project Preview](https://img.shields.io/badge/Status-Active-brightgreen)
![License](https://img.shields.io/badge/License-MIT-blue)

## ✨ Features

- 🚀 **Fast 3D Rendering**: High-performance visualization using [VTK.js](https://kitware.github.io/vtk-js/).
- 🧪 **DICOM SEG Support**: Seamlessly parse and load DICOM segmentation objects using [dcmjs](https://github.com/dcmjs-org/dcmjs).
- 🎨 **Segment Management**: 
    - List all structures (e.g., organs, tumors) within a SEG file.
    - View metadata including volume (cc) and dimensions (mm).
    - Toggle visibility for individual segments.
- 📤 **STL Export**: Export any segment to an STL file for 3D printing or further analysis.
- ⚙️ **WASM Acceleration**: Powered by `@icr/polyseg-wasm` in a dedicated Web Worker for efficient labelmap-to-surface conversion.

## 🛠️ Tech Stack

- **Framework**: [React 19](https://react.dev/)
- **Visualization**: [VTK.js](https://kitware.github.io/vtk-js/)
- **DICOM Parsing**: [dcmjs](https://github.com/dcmjs-org/dcmjs)
- **Segmentation Engine**: [@icr/polyseg-wasm](https://github.com/ICR-PolySeg/polyseg-wasm)
- **Language**: [TypeScript](https://www.typescriptlang.org/)

## 🚀 Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) (v16.x or higher)
- npm or yarn

### Installation

1. **Clone the repository:**
   ```bash
   git clone https://github.com/vishnusureshperumbavoor/segmentation-dicom-viewer.git
   cd segmentation-dicom-viewer
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

### Running Locally

1. **Start a local Orthanc server (DICOMweb backend):**
   ```bash
   docker run --rm -p 8042:8042 -p 4242:4242 jodogne/orthanc-plugins
   ```

2. **Start the development server:**
   ```bash
   npm start
   ```

3. Open [http://localhost:3000](http://localhost:3000) in your browser.

## 📖 Usage

1. **Upload**: Drag and drop or select a `.dcm` (DICOM SEG) file using the sidebar.
2. **Explore**: Once loaded, the 3D surface will be rendered in the main viewport.
3. **Analyze**: Check the sidebar for detailed information about each segment, including its name, category, and calculated volume.
4. **Control**: Use the toggle switches to show/hide specific segments.
5. **Export**: Click the download icon next to a segment to save it as an STL file.

## 🏗️ Architecture

The project follows a modular structure:
- `/src/components`: UI components including the `VtkViewer` and `ControlPanel`.
- `/src/services`: Background services for handling heavy computations.
- `/src/workers`: Web Workers for running WASM-based segmentation processing off the main thread.
- `/src/utils`: Helper functions for DICOM parsing and data conversion.

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.
