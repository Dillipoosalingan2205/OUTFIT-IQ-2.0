
import { useEffect, useRef, useState } from 'react';
import {
  Camera,
  Upload,
  Sparkles,
  User,
  Shirt,
  Calendar,
  ShoppingBag,
  ArrowRight,
  ArrowLeft,
  RotateCcw,
  Check,
  Clock3,
  Trash2,
  WandSparkles,
  Palette,
  ShieldCheck,
  Sun,
  Moon,
  CloudSun,
} from 'lucide-react';
import './App.css';

/* -------------------------------------------
   CAMERA COMPONENT
   Full-body photos support a 3, 5, or 10 sec
   automatic capture timer. Selfies are instant.
-------------------------------------------- */

function SelfieCapture({ onCapture, title }) {
  const isFullBody = /full body/i.test(title || '');

  const [isStreaming, setIsStreaming] = useState(false);
  const [capturedImage, setCapturedImage] = useState(null);
  const [showFileUpload, setShowFileUpload] = useState(false);
  const [cameraError, setCameraError] = useState('');
  const [timerSeconds, setTimerSeconds] = useState(5);
  const [countdown, setCountdown] = useState(null);

  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const streamRef = useRef(null);
  const fileInputRef = useRef(null);

  const startCamera = async () => {
    setCameraError('');
    setShowFileUpload(false);
    setCountdown(null);

    try {
      if (!navigator.mediaDevices?.getUserMedia) {
        throw new Error(
          'Camera access requires localhost or a secure HTTPS connection.'
        );
      }

      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: 'user',
          width: { ideal: 1280 },
          height: { ideal: 720 },
        },
        audio: false,
      });

      streamRef.current = stream;
      setIsStreaming(true);
    } catch (error) {
      console.error('Camera error:', error);

      if (
        error.name === 'NotAllowedError' ||
        error.name === 'PermissionDeniedError'
      ) {
        setCameraError(
          'Camera permission was denied. Allow camera access in your browser settings.'
        );
      } else if (error.name === 'NotFoundError') {
        setCameraError(
          'No camera was found. Connect a camera or upload a photo.'
        );
      } else if (error.name === 'NotReadableError') {
        setCameraError(
          'Your camera may be in use by another app. Close it and try again.'
        );
      } else {
        setCameraError(error.message || 'Unable to open the camera.');
      }

      setShowFileUpload(true);
    }
  };

  const stopCamera = () => {
    setCountdown(null);

    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }

    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }

    setIsStreaming(false);
  };

  const capturePhoto = () => {
    const video = videoRef.current;
    const canvas = canvasRef.current;

    if (!video || !canvas || !video.videoWidth || !video.videoHeight) {
      setCameraError('Camera is not ready yet. Please wait and try again.');
      setCountdown(null);
      return;
    }

    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;

    const context = canvas.getContext('2d');

    if (!context) {
      setCameraError('Unable to capture the photo. Please try again.');
      return;
    }

    // Mirror the saved photo to match the front-camera preview.
    context.save();
    context.translate(canvas.width, 0);
    context.scale(-1, 1);
    context.drawImage(video, 0, 0, canvas.width, canvas.height);
    context.restore();

    const imageData = canvas.toDataURL('image/jpeg', 0.9);

    setCapturedImage(imageData);
    setCameraError('');
    stopCamera();
    onCapture?.(imageData);
  };

  const startTimedCapture = () => {
    if (!isStreaming || countdown !== null) return;
    setCameraError('');
    setCountdown(timerSeconds);
  };

  useEffect(() => {
    if (countdown === null) return undefined;

    if (countdown === 0) {
      capturePhoto();
      return undefined;
    }

    const timer = window.setTimeout(() => {
      setCountdown((previous) =>
        previous === null ? null : previous - 1
      );
    }, 1000);

    return () => window.clearTimeout(timer);
  }, [countdown]);

  useEffect(() => {
    if (!isStreaming || !videoRef.current || !streamRef.current) return;

    const video = videoRef.current;
    video.srcObject = streamRef.current;

    video.play().catch((error) => {
      console.error('Video playback error:', error);
      setCameraError('Camera preview could not start. Please try again.');
    });
  }, [isStreaming]);

  useEffect(() => {
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
        streamRef.current = null;
      }
    };
  }, []);

  const handleFileUpload = (file) => {
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setCameraError('Please select a valid image file.');
      return;
    }

    const reader = new FileReader();

    reader.onload = (event) => {
      const imageData = event.target?.result;
      setCapturedImage(imageData);
      setCameraError('');
      setShowFileUpload(false);
      onCapture?.(imageData);
    };

    reader.onerror = () => {
      setCameraError('Unable to read this image. Please try another file.');
    };

    reader.readAsDataURL(file);
  };

  const retakePhoto = () => {
    setCapturedImage(null);
    setCameraError('');
    setShowFileUpload(false);
    setCountdown(null);
  };

  return (
    <section className="camera-card">
      <div className="camera-card-heading">
        <div className="camera-icon">
          <Camera size={21} />
        </div>
        <div>
          <h3>{title}</h3>
          <p>
            {isFullBody
              ? 'Capture your complete look from head to toe.'
              : 'Add a clear selfie to personalize your style.'}
          </p>
        </div>
      </div>

      {cameraError && (
        <div className="camera-error" role="alert">
          {cameraError}
        </div>
      )}

      {!isStreaming && !capturedImage && !showFileUpload && (
        <div
          className={`camera-placeholder ${
            isFullBody ? 'full-body-camera-frame' : ''
          }`}
        >
          <div className="camera-placeholder-icon">
            <Camera size={34} />
          </div>
          <h4>{isFullBody ? 'Full-body photo' : 'Your style selfie'}</h4>
          <p>
            {isFullBody
              ? 'Position your camera so your head and feet are visible.'
              : 'Use good lighting and face the camera.'}
          </p>
          <button type="button" className="primary-button" onClick={startCamera}>
            <Camera size={18} /> Open camera
          </button>
          <button
            type="button"
            className="text-button"
            onClick={() => {
              setCameraError('');
              setShowFileUpload(true);
            }}
          >
            <Upload size={16} /> Upload a photo instead
          </button>
        </div>
      )}

      {showFileUpload && !capturedImage && (
        <div className="camera-placeholder">
          <div className="camera-placeholder-icon">
            <Upload size={34} />
          </div>
          <h4>Choose a photo</h4>
          <p>Select a photo from your device.</p>
          <input
            ref={fileInputRef}
            className="visually-hidden"
            type="file"
            accept="image/*"
            onChange={(event) =>
              handleFileUpload(event.target.files?.[0])
            }
          />
          <button
            type="button"
            className="primary-button"
            onClick={() => fileInputRef.current?.click()}
          >
            <Upload size={18} /> Choose photo
          </button>
          <button
            type="button"
            className="text-button"
            onClick={() => {
              setCameraError('');
              setShowFileUpload(false);
            }}
          >
            Back to camera
          </button>
        </div>
      )}

      {isStreaming && (
        <div
          className={`camera-live-frame ${
            isFullBody ? 'full-body-camera-frame' : ''
          }`}
        >
          <video
            ref={videoRef}
            autoPlay
            playsInline
            muted
            className={`camera-video ${
              isFullBody ? 'full-body-camera-preview' : ''
            }`}
          />

          <div className="live-indicator">
            <span /> LIVE
          </div>

          {isFullBody && (
            <div className="full-body-guide" aria-hidden="true">
              <span className="guide-head" />
              <span className="guide-body" />
              <span className="guide-legs" />
            </div>
          )}

          {countdown !== null && (
            <div className="capture-countdown-overlay">
              <div className="capture-countdown-number">
                {countdown === 0 ? '📸' : countdown}
              </div>
              <p>
                {countdown === 0
                  ? 'Capturing your photo...'
                  : 'Get into your pose'}
              </p>
            </div>
          )}
        </div>
      )}

      {capturedImage && (
        <div
          className={`captured-photo-frame ${
            isFullBody ? 'full-body-camera-frame' : ''
          }`}
        >
          <img
            src={capturedImage}
            alt={isFullBody ? 'Captured full-body photo' : 'Captured selfie'}
            className={isFullBody ? 'full-body-captured-image' : ''}
          />
          <span className="photo-success">
            <Check size={17} /> Photo ready
          </span>
        </div>
      )}

      <canvas ref={canvasRef} className="visually-hidden" />

      {isStreaming && isFullBody && (
        <div className="timer-panel">
          <label htmlFor="full-body-timer">
            <Clock3 size={17} /> Automatic capture timer
          </label>
          <select
            id="full-body-timer"
            value={timerSeconds}
            disabled={countdown !== null}
            onChange={(event) => setTimerSeconds(Number(event.target.value))}
          >
            <option value={3}>3 seconds — Quick pose</option>
            <option value={5}>5 seconds — Recommended</option>
            <option value={10}>10 seconds — Extra time</option>
          </select>
          <p>Choose your timer, start the countdown, and step into position.</p>
        </div>
      )}

      <div className="camera-actions">
        {isStreaming && (
          <>
            <button
              type="button"
              className="secondary-button"
              onClick={stopCamera}
            >
              Cancel
            </button>

            <button
              type="button"
              className="primary-button"
              onClick={isFullBody ? startTimedCapture : capturePhoto}
              disabled={countdown !== null}
            >
              <Camera size={18} />
              {isFullBody
                ? countdown !== null
                  ? `Capturing in ${countdown}...`
                  : 'Start timer'
                : 'Capture selfie'}
            </button>

            {isFullBody && countdown !== null && (
              <button
                type="button"
                className="secondary-button"
                onClick={() => setCountdown(null)}
              >
                Cancel timer
              </button>
            )}
          </>
        )}

        {capturedImage && (
          <button
            type="button"
            className="secondary-button"
            onClick={retakePhoto}
          >
            <RotateCcw size={17} /> Retake photo
          </button>
        )}
      </div>
    </section>
  );
}

/* -------------------------------------------
   REUSABLE PAGE HEADER
-------------------------------------------- */

function PageHeader({ step, title, description, onBack }) {
  return (
    <header className="page-header">
      <button
        type="button"
        className="back-link"
        onClick={onBack}
        aria-label="Go back"
      >
        <ArrowLeft size={18} />
        Back
      </button>

      <div className="step-label">STEP {step} OF 3</div>
      <h1>{title}</h1>
      <p>{description}</p>

      <div className="step-progress" aria-label={`Step ${step} of 3`}>
        {[1, 2, 3].map((number) => (
          <span
            key={number}
            className={number <= step ? 'progress-active' : ''}
          />
        ))}
      </div>
    </header>
  );
}

/* -------------------------------------------
   MAIN OUTFITIQ APPLICATION
-------------------------------------------- */

export default function OutfitIQ() {
  const [currentPage, setCurrentPage] = useState(0);
  const [userInfo, setUserInfo] = useState({
    gender: '',
    height: '',
    weight: '',
    selfie: null,
    fullBody: null,
  });
  const [wardrobe, setWardrobe] = useState([]);
  const [occasion, setOccasion] = useState({
    timeOfDay: '',
    eventType: '',
  });
  const [outfitSuggestions, setOutfitSuggestions] = useState(null);
  const [showUpgrade, setShowUpgrade] = useState(false);

  const handleWardrobeUpload = (files, category) => {
    if (!files?.length) return;

    Array.from(files).forEach((file) => {
      if (!file.type.startsWith('image/')) return;

      const reader = new FileReader();

      reader.onload = (event) => {
        setWardrobe((previous) => [
          ...previous,
          {
            id: `${Date.now()}-${Math.random()}`,
            dataUrl: event.target.result,
            name: file.name,
            category,
          },
        ]);
      };

      reader.readAsDataURL(file);
    });
  };

  const generateOutfits = () => {
    setCurrentPage(4);

    window.setTimeout(() => {
      const traditional = ['Traditional', 'Wedding', 'Festival'].includes(
        occasion.eventType
      );

      const tops = wardrobe.filter((item) => item.category === 'tops');
      const bottoms = wardrobe.filter((item) => item.category === 'bottoms');
      const shoes = wardrobe.filter((item) => item.category === 'shoes');
      const accessories = wardrobe.filter(
        (item) => item.category === 'accessories'
      );

      const outfits = [];
      const count = Math.min(3, tops.length, bottoms.length);

      for (let index = 0; index < count; index += 1) {
        const items = [tops[index], bottoms[index]];

        if (shoes[index]) items.push(shoes[index]);
        if (accessories[index]) items.push(accessories[index]);

        outfits.push({
          id: index + 1,
          name: traditional
            ? ['Traditional Elegance', 'Festive Charm', 'Cultural Grace'][index]
            : ['Modern Chic', 'Sophisticated Style', 'Everyday Statement'][index],
          items,
          reasoning: `A wardrobe combination to consider for your ${occasion.eventType.toLowerCase()} occasion in the ${occasion.timeOfDay.toLowerCase()}.`,
        });
      }

      setOutfitSuggestions({
        outfits,
        stylingTips:
          'Keep your outfit balanced. If one piece has a bold pattern, pair it with simpler pieces and comfortable footwear.',
        colorAdvice:
          'Try combining one main color with a complementary neutral. Repeat a color in your shoes or accessories to create a coordinated look.',
        upgradeRecommendations:
          'Consider adding a versatile neutral top, well-fitting bottoms, and footwear that works with several items already in your wardrobe.',
      });

      setCurrentPage(5);
    }, 1600);
  };

  const resetApp = () => {
    setCurrentPage(0);
    setUserInfo({
      gender: '',
      height: '',
      weight: '',
      selfie: null,
      fullBody: null,
    });
    setWardrobe([]);
    setOccasion({ timeOfDay: '', eventType: '' });
    setOutfitSuggestions(null);
    setShowUpgrade(false);
  };

  const categories = [
    { name: 'Tops', key: 'tops', icon: '👕', tone: 'lavender' },
    { name: 'Bottoms', key: 'bottoms', icon: '👖', tone: 'blue' },
    { name: 'Shoes', key: 'shoes', icon: '👟', tone: 'peach' },
    { name: 'Accessories', key: 'accessories', icon: '👜', tone: 'pink' },
  ];

  const occasions = [
    { name: 'Formal', icon: '✦' },
    { name: 'Semi-formal', icon: '◇' },
    { name: 'Casual', icon: '☁' },
    { name: 'Party', icon: '✧' },
    { name: 'Streetwear', icon: '▧' },
    { name: 'Classy', icon: '♢' },
    { name: 'Traditional', icon: '🪔' },
    { name: 'Sporty', icon: '↗' },
    { name: 'Date Night', icon: '♡' },
    { name: 'Interview', icon: '▤' },
    { name: 'Wedding', icon: '✿' },
    { name: 'Festival', icon: '✺' },
  ];

  /* PAGE 0 — WELCOME */
  if (currentPage === 0) {
    return (
      <main className="welcome-page">
        <nav className="top-nav">
          <div className="brand">
            <div className="brand-mark"><Sparkles size={22} /></div>
            <span>Outfit<span className="brand-accent">IQ</span></span>
          </div>
          <span className="nav-note">YOUR PERSONAL AI STYLIST</span>
        </nav>

        <section className="welcome-layout">
          <div className="welcome-copy">
            <div className="eyebrow">
              <Sparkles size={15} /> STYLE, MADE PERSONAL
            </div>
            <h1>
              Your wardrobe.
              <br />
              <span>Your rules.</span>
              <br />
              Your best look.
            </h1>
            <p>
              Discover outfits that feel like you. Get personalized styling
              ideas using your wardrobe, your occasion, and your unique style.
            </p>

            <button
              type="button"
              className="primary-button welcome-cta"
              onClick={() => setCurrentPage(1)}
            >
              Create my style <ArrowRight size={19} />
            </button>

            <div className="welcome-benefits">
              <div><ShieldCheck size={17} /> Personalised suggestions</div>
              <div><Shirt size={17} /> Your own wardrobe</div>
            </div>
          </div>

          <div className="welcome-art">
            <div className="art-glow" />
            <div className="fashion-card fashion-card-back">
              <div className="fashion-shape shape-one" />
              <div className="fashion-shape shape-two" />
              <div className="fashion-shape shape-three" />
            </div>
            <div className="fashion-card fashion-card-front">
              <div className="art-topline">
                <span>THE STYLE EDIT</span>
                <Sparkles size={17} />
              </div>
              <div className="fashion-illustration">
                <div className="illustration-head" />
                <div className="illustration-hair" />
                <div className="illustration-neck" />
                <div className="illustration-body" />
                <div className="illustration-arm arm-left" />
                <div className="illustration-arm arm-right" />
                <div className="illustration-skirt" />
                <div className="illustration-leg leg-left" />
                <div className="illustration-leg leg-right" />
              </div>
              <div className="art-caption">
                <div>
                  <span>YOUR STYLE PROFILE</span>
                  <strong>Effortlessly you.</strong>
                </div>
                <div className="art-sparkle"><Sparkles size={21} /></div>
              </div>
            </div>
            <div className="floating-note note-top">
              <span className="note-dot" />
              Looks made for you
            </div>
            <div className="floating-note note-bottom">
              <Palette size={17} /> Find your color story
            </div>
          </div>
        </section>

        <footer className="welcome-footer">
          <span>OUTFITIQ © PERSONAL STYLE, REIMAGINED</span>
          <span>Discover · Coordinate · Repeat</span>
        </footer>
      </main>
    );
  }

  /* PAGE 1 — PROFILE */
  if (currentPage === 1) {
    return (
      <main className="app-page">
        <div className="app-shell">
          <PageHeader
            step={1}
            title="Let's get to know you"
            description="A few details help us personalise your outfit suggestions."
            onBack={() => setCurrentPage(0)}
          />

          <section className="content-panel">
            <div className="section-heading">
              <div className="section-icon"><User size={20} /></div>
              <div>
                <h2>Your style profile</h2>
                <p>Tell us a little about yourself.</p>
              </div>
            </div>

            <label className="field-label">How do you identify?</label>
            <div className="choice-row">
              {['Male', 'Female', 'Other'].map((gender) => (
                <button
                  type="button"
                  key={gender}
                  className={`choice-button ${userInfo.gender === gender ? 'selected' : ''}`}
                  onClick={() =>
                    setUserInfo((previous) => ({ ...previous, gender }))
                  }
                >
                  {gender}
                  {userInfo.gender === gender && <Check size={16} />}
                </button>
              ))}
            </div>

            <div className="form-grid">
              <div>
                <label className="field-label" htmlFor="height">Height (cm)</label>
                <input
                  id="height"
                  type="number"
                  min="1"
                  value={userInfo.height}
                  onChange={(event) =>
                    setUserInfo((previous) => ({
                      ...previous,
                      height: event.target.value,
                    }))
                  }
                  placeholder="e.g. 170"
                />
              </div>
              <div>
                <label className="field-label" htmlFor="weight">Weight (kg)</label>
                <input
                  id="weight"
                  type="number"
                  min="1"
                  value={userInfo.weight}
                  onChange={(event) =>
                    setUserInfo((previous) => ({
                      ...previous,
                      weight: event.target.value,
                    }))
                  }
                  placeholder="e.g. 65"
                />
              </div>
            </div>

            <div className="camera-grid">
              <SelfieCapture
                title="Take your selfie"
                onCapture={(image) =>
                  setUserInfo((previous) => ({
                    ...previous,
                    selfie: image,
                  }))
                }
              />
              <SelfieCapture
                title="Take full body photo"
                onCapture={(image) =>
                  setUserInfo((previous) => ({
                    ...previous,
                    fullBody: image,
                  }))
                }
              />
            </div>

            <div className="panel-footer">
              <p className="privacy-note">
                <ShieldCheck size={16} /> Your photos are used in this session
                to personalise your experience.
              </p>
              <button
                type="button"
                className="primary-button"
                disabled={
                  !userInfo.gender ||
                  !userInfo.height ||
                  !userInfo.weight ||
                  !userInfo.selfie ||
                  !userInfo.fullBody
                }
                onClick={() => setCurrentPage(2)}
              >
                Continue <ArrowRight size={18} />
              </button>
            </div>
          </section>
        </div>
      </main>
    );
  }

  /* PAGE 2 — WARDROBE */
  if (currentPage === 2) {
    return (
      <main className="app-page">
        <div className="app-shell app-shell-wide">
          <PageHeader
            step={2}
            title="Build your wardrobe"
            description="Upload the pieces you own. We'll help you style them in new ways."
            onBack={() => setCurrentPage(1)}
          />

          <section className="content-panel">
            <div className="section-heading">
              <div className="section-icon"><Shirt size={20} /></div>
              <div>
                <h2>Your closet, your possibilities</h2>
                <p>Add at least one clothing item to continue.</p>
              </div>
              <span className="item-count">{wardrobe.length} ITEMS</span>
            </div>

            <div className="wardrobe-grid">
              {categories.map((category) => {
                const count = wardrobe.filter(
                  (item) => item.category === category.key
                ).length;

                return (
                  <div
                    className={`wardrobe-category ${category.tone}`}
                    key={category.key}
                  >
                    <div className="category-top">
                      <span className="category-emoji">{category.icon}</span>
                      <span className="category-count">{count} items</span>
                    </div>
                    <h3>{category.name}</h3>
                    <p>
                      {category.key === 'tops' && 'Shirts, tees, blouses'}
                      {category.key === 'bottoms' && 'Jeans, trousers, skirts'}
                      {category.key === 'shoes' && 'Sneakers, heels, flats'}
                      {category.key === 'accessories' && 'Bags, jewellery, extras'}
                    </p>
                    <label className="upload-button" htmlFor={`upload-${category.key}`}>
                      <Upload size={17} /> Add photos
                    </label>
                    <input
                      id={`upload-${category.key}`}
                      type="file"
                      accept="image/*"
                      multiple
                      className="visually-hidden"
                      onChange={(event) => {
                        handleWardrobeUpload(event.target.files, category.key);
                        event.target.value = '';
                      }}
                    />
                  </div>
                );
              })}
            </div>

            {wardrobe.length > 0 && (
              <div className="wardrobe-items-section">
                <div className="section-heading compact-heading">
                  <div>
                    <h2>Your uploaded pieces</h2>
                    <p>Remove any item you no longer want to use.</p>
                  </div>
                </div>
                <div className="uploaded-items-grid">
                  {wardrobe.map((item, index) => (
                    <article className="uploaded-item" key={item.id}>
                      <img src={item.dataUrl} alt={item.name} />
                      <div className="uploaded-item-info">
                        <span>ITEM {index + 1}</span>
                        <strong>{item.name}</strong>
                        <small>{item.category}</small>
                      </div>
                      <button
                        type="button"
                        className="remove-item"
                        aria-label={`Remove ${item.name}`}
                        onClick={() =>
                          setWardrobe((previous) =>
                            previous.filter((entry) => entry.id !== item.id)
                          )
                        }
                      >
                        <Trash2 size={16} />
                      </button>
                    </article>
                  ))}
                </div>
              </div>
            )}

            <div className="panel-footer">
              <button
                type="button"
                className="secondary-button"
                onClick={() => setCurrentPage(1)}
              >
                <ArrowLeft size={18} /> Back
              </button>
              <button
                type="button"
                className="primary-button"
                disabled={wardrobe.length === 0}
                onClick={() => setCurrentPage(3)}
              >
                Choose occasion <ArrowRight size={18} />
              </button>
            </div>
          </section>
        </div>
      </main>
    );
  }

  /* PAGE 3 — OCCASION */
  if (currentPage === 3) {
    const timeOptions = [
      { name: 'Morning', icon: <Sun size={20} /> },
      { name: 'Afternoon', icon: <CloudSun size={20} /> },
      { name: 'Evening', icon: <Sun size={20} /> },
      { name: 'Night', icon: <Moon size={20} /> },
    ];

    return (
      <main className="app-page">
        <div className="app-shell">
          <PageHeader
            step={3}
            title="Dress for the moment"
            description="Tell us where you're going and when. We'll help you put the look together."
            onBack={() => setCurrentPage(2)}
          />

          <section className="content-panel">
            <div className="section-heading">
              <div className="section-icon"><Calendar size={20} /></div>
              <div>
                <h2>What's the occasion?</h2>
                <p>Choose the time and the kind of event.</p>
              </div>
            </div>

            <label className="field-label">Time of day</label>
            <div className="time-grid">
              {timeOptions.map((time) => (
                <button
                  type="button"
                  key={time.name}
                  className={`time-choice ${occasion.timeOfDay === time.name ? 'selected' : ''}`}
                  onClick={() =>
                    setOccasion((previous) => ({
                      ...previous,
                      timeOfDay: time.name,
                    }))
                  }
                >
                  {time.icon}
                  <span>{time.name}</span>
                  {occasion.timeOfDay === time.name && <Check size={16} />}
                </button>
              ))}
            </div>

            <label className="field-label occasion-label">Type of occasion</label>
            <div className="occasion-grid">
              {occasions.map((event) => (
                <button
                  type="button"
                  key={event.name}
                  className={`occasion-choice ${occasion.eventType === event.name ? 'selected' : ''}`}
                  onClick={() =>
                    setOccasion((previous) => ({
                      ...previous,
                      eventType: event.name,
                    }))
                  }
                >
                  <span>{event.icon}</span>
                  {event.name}
                  {occasion.eventType === event.name && <Check size={16} />}
                </button>
              ))}
            </div>

            <div className="panel-footer">
              <button
                type="button"
                className="secondary-button"
                onClick={() => setCurrentPage(2)}
              >
                <ArrowLeft size={18} /> Back
              </button>
              <button
                type="button"
                className="primary-button"
                disabled={!occasion.timeOfDay || !occasion.eventType}
                onClick={generateOutfits}
              >
                <Sparkles size={18} /> Generate my outfits
              </button>
            </div>
          </section>
        </div>
      </main>
    );
  }

  /* PAGE 4 — LOADING */
  if (currentPage === 4) {
    return (
      <main className="loading-page">
        <div className="loading-orbit">
          <div className="loading-orbit-inner">
            <WandSparkles size={38} />
          </div>
        </div>
        <p className="eyebrow">YOUR PERSONAL STYLE STUDIO</p>
        <h1>Putting your look together...</h1>
        <p>Reviewing your wardrobe and your chosen occasion.</p>
        <div className="loading-bar"><span /></div>
      </main>
    );
  }

  /* PAGE 5 — RESULTS */
  return (
    <main className="app-page">
      <div className="app-shell app-shell-wide">
        <header className="results-hero">
          <div className="eyebrow"><Sparkles size={15} /> YOUR STYLE EDIT</div>
          <h1>Your next favourite look.</h1>
          <p>
            Ideas for your {occasion.eventType.toLowerCase()} occasion ·{' '}
            {occasion.timeOfDay}
          </p>
          <button
            type="button"
            className="secondary-button"
            onClick={() => setShowUpgrade((previous) => !previous)}
          >
            <ShoppingBag size={17} />
            {showUpgrade ? 'Hide wardrobe tips' : 'Wardrobe upgrade tips'}
          </button>
        </header>

        {outfitSuggestions?.outfits.length > 0 ? (
          <div className="outfit-grid">
            {outfitSuggestions.outfits.map((outfit, index) => (
              <article className="outfit-card" key={outfit.id}>
                <div className={`outfit-card-top outfit-tone-${index + 1}`}>
                  <div className="outfit-number">LOOK 0{index + 1}</div>
                  <Sparkles size={19} />
                  <div className="outfit-preview">
                    {outfit.items.map((item) => (
                      <img key={item.id} src={item.dataUrl} alt={item.name} />
                    ))}
                  </div>
                </div>

                <div className="outfit-card-content">
                  <h2>{outfit.name}</h2>
                  <p className="outfit-reason">{outfit.reasoning}</p>

                  <div className="outfit-item-list">
                    {outfit.items.map((item) => (
                      <div className="outfit-item-row" key={item.id}>
                        <img src={item.dataUrl} alt={item.name} />
                        <div>
                          <strong>{item.name}</strong>
                          <small>{item.category}</small>
                        </div>
                        <Check size={17} />
                      </div>
                    ))}
                  </div>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <section className="empty-results">
            <div className="section-icon"><Shirt size={23} /></div>
            <h2>Add a few more pieces to complete your look</h2>
            <p>
              Outfit combinations need at least one top and one bottom. Add
              items in those categories to get combinations here.
            </p>
            <button
              type="button"
              className="primary-button"
              onClick={() => setCurrentPage(2)}
            >
              Update wardrobe <ArrowRight size={18} />
            </button>
          </section>
        )}

        <div className="advice-grid">
          <article className="advice-card advice-lavender">
            <div className="advice-icon"><Sparkles size={20} /></div>
            <h3>Styling notes</h3>
            <p>{outfitSuggestions?.stylingTips}</p>
          </article>
          <article className="advice-card advice-peach">
            <div className="advice-icon"><Palette size={20} /></div>
            <h3>Color story</h3>
            <p>{outfitSuggestions?.colorAdvice}</p>
          </article>
        </div>

        {showUpgrade && (
          <section className="upgrade-panel">
            <div className="section-icon"><ShoppingBag size={20} /></div>
            <div>
              <h3>Build a more versatile wardrobe</h3>
              <p>{outfitSuggestions?.upgradeRecommendations}</p>
            </div>
          </section>
        )}

        <div className="results-actions">
          <button
            type="button"
            className="secondary-button"
            onClick={() => setCurrentPage(3)}
          >
            <ArrowLeft size={18} /> Change occasion
          </button>
          <button type="button" className="primary-button" onClick={resetApp}>
            Start a new style session <RotateCcw size={17} />
          </button>
        </div>

        <footer className="app-footer">
          <span>OUTFITIQ</span>
          <span>Style starts with what you own.</span>
        </footer>
      </div>
    </main>
  );
}
