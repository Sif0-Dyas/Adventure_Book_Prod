import React, { useState, useRef, useEffect, useCallback } from 'react';
import Webcam from 'react-webcam';
import { BrowserMultiFormatReader } from '@zxing/library';

const BarcodeScanner = ({ onBarcodeDetected, onClose }) => {
    const [isScanning, setIsScanning] = useState(false);
    const [error, setError] = useState('');
    const [manualInput, setManualInput] = useState('');
    const [facingMode, setFacingMode] = useState('environment'); // Default to back camera
    const webcamRef = useRef(null);
    const scannerRef = useRef(null);
    const [hasPermission, setHasPermission] = useState(null);

    useEffect(() => {
        // Check camera permission
        const checkPermission = async () => {
            try {
                const stream = await navigator.mediaDevices.getUserMedia({ video: true });
                stream.getTracks().forEach(track => track.stop());
                setHasPermission(true);
            } catch (err) {
                console.error('Camera permission denied:', err);
                setHasPermission(false);
                setError('Camera permission denied. Please allow camera access or enter barcode manually.');
            }
        };

        checkPermission();
        scannerRef.current = new BrowserMultiFormatReader();

        return () => {
            if (scannerRef.current) {
                scannerRef.current.reset();
            }
        };
    }, []);

    const startScanning = useCallback(async () => {
        if (!scannerRef.current || !webcamRef.current || !hasPermission) return;

        setIsScanning(true);
        setError('');

        try {
            const videoElement = webcamRef.current.video;
            if (!videoElement) return;

            // Start scanning from the video stream
            const result = await scannerRef.current.decodeOnceFromVideoDevice(undefined, videoElement);
            if (result) {
                const barcodeText = result.getText();
                console.log('Barcode detected:', barcodeText);
                onBarcodeDetected(barcodeText);
                setIsScanning(false);
            }
        } catch (err) {
            console.error('Scanning error:', err);
            setError('Error scanning barcode. Please try again or enter manually.');
            setIsScanning(false);
        }
    }, [onBarcodeDetected, hasPermission]);

    const stopScanning = () => {
        if (scannerRef.current) {
            scannerRef.current.reset();
        }
        setIsScanning(false);
    };

    const handleManualSubmit = (e) => {
        e.preventDefault();
        if (manualInput.trim()) {
            onBarcodeDetected(manualInput.trim());
        }
    };

    const toggleCamera = () => {
        setFacingMode(prev => prev === 'user' ? 'environment' : 'user');
    };

    const videoConstraints = {
        width: 1280,
        height: 720,
        facingMode: facingMode
    };

    return (
        <div>
            <div>
                <div>
                    <h3>Scan Barcode</h3>
                    <button
                        onClick={onClose}
                    >
                        ×
                    </button>
                </div>

                {error && (
                    <div>
                        {error}
                    </div>
                )}

                {/* Camera Scanner */}
                {hasPermission && (
                    <div>
                        <div>
                            <Webcam
                                ref={webcamRef}
                                audio={false}
                                width={320}
                                height={240}
                                screenshotFormat="image/jpeg"
                                videoConstraints={videoConstraints}
                                onUserMedia={() => setError('')}
                                onUserMediaError={(err) => {
                                    console.error('Camera error:', err);
                                    setError('Failed to access camera. Please check permissions.');
                                    setHasPermission(false);
                                }}
                            />
                            
                            {/* Scanning overlay */}
                            <div>
                                <div>
                                    <div>
                                        Position barcode here
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div>
                            <button
                                onClick={isScanning ? stopScanning : startScanning}
                                disabled={!hasPermission}
                            >
                                {isScanning ? (
                                    <div>
                                        <div></div>
                                        Stop Scan
                                    </div>
                                ) : (
                                    '📷 Start Scan'
                                )}
                            </button>
                            
                            <button
                                onClick={toggleCamera}
                                title="Switch Camera"
                            >
                                🔄
                            </button>
                        </div>
                    </div>
                )}

                {/* Manual Input */}
                <div>
                    <h4>Or enter barcode manually:</h4>
                    <form onSubmit={handleManualSubmit}>
                        <input
                            type="text"
                            value={manualInput}
                            onChange={(e) => setManualInput(e.target.value)}
                            placeholder="Enter UPC/EAN barcode number..."
                            pattern="[0-9]+"
                            title="Please enter only numbers"
                        />
                        <button
                            type="submit"
                            disabled={!manualInput.trim()}
                        >
                            Search by Barcode
                        </button>
                    </form>
                </div>

                <div>
                    📱 Point camera at UPC/EAN barcode on game box
                </div>
            </div>
        </div>
    );
};

export default BarcodeScanner;