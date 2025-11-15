import React, { useState, useEffect, useCallback, useRef } from 'react';

// --- Default Positions and Colors (Constants) ---
const DEFAULT_LOGO_POS_Y = 20;
const DEFAULT_LOGO_POS_X = 10;
const DEFAULT_HEADER_POS_Y = 8;
const DEFAULT_HEADER_POS_X = 50;
const DEFAULT_SIGNATURE_POS_Y = 88;
const DEFAULT_SIGNATURE_POS_X = 75;
const DEFAULT_PHOTO_POS_Y = 35;
const DEFAULT_PHOTO_POS_X = 50;

// Root CSS Variables
const CSS_VARS = {
    colorPrimary: '#8a2be2', // BlueViolet / Deep Purple
    colorPrimaryLight: '#9955ea',
    colorSecondary: '#ff69b4', // Hot Pink Accent
    colorDarkBg: '#1a1a2e', // Dark theme background
    colorCardBg: '#272744', // Slightly lighter card background
    colorTextLight: '#e0e0f0',
    colorTextDark: '#333',
    fontMain: "'Roboto', sans-serif",
};

// --- Main App Component ---
const App = () => {
    // --- State Management ---
    const [name, setName] = useState('ALEXANDER VANCE');
    const [team, setTeam] = useState('SPARKTECH UNIVERSITY');
    const [expiryDate, setExpiryDate] = useState('12 / 2026');
    const [photoUrl, setPhotoUrl] = useState('https://placehold.co/100x100/9955ea/ffffff?text=PHOTO');
    
    // Position states
    const [idPos, setIdPos] = useState({ y: 20, x: 90 });
    const [namePos, setNamePos] = useState({ y: 65, x: 50 });
    const [teamPos, setTeamPos] = useState({ y: 75, x: 50 });
    const [expiryPos, setExpiryDatePos] = useState({ y: 88, x: 25 });

    // Style states
    const [idFont, setIdFont] = useState('monospace');
    const [idColor, setIdColor] = useState(CSS_VARS.colorSecondary);
    const [nameFont, setNameFont] = useState("'Montserrat', sans-serif");
    const [nameColor, setNameColor] = useState('#FFFFFF');
    const [teamFont, setTeamFont] = useState("'Roboto', sans-serif");
    const [teamColor, setTeamColor] = useState(CSS_VARS.colorSecondary);
    
    // --- Focus Restoration Refs (Typing fix) ---
    const nameInputRef = useRef(null);
    const teamInputRef = useRef(null);
    const expiryInputRef = useRef(null);
    
    const nameCursorPos = useRef({ start: null, end: null });
    const teamCursorPos = useRef({ start: null, end: null });
    const expiryCursorPos = useRef({ start: null, end: null });

    // --- ID Generation Logic ---
    const idMetadata = useRef({
        randomPart: Math.floor(Math.random() * 1000).toString().padStart(3, '0'),
    });
    
    const generateStableUniqueId = useCallback((currentName) => {
        const stableRandomPart = idMetadata.current.randomPart;
        
        const cleanedName = (currentName || '').replace(/[^a-zA-Z]/g, '').toUpperCase();
        let namePart = '';

        if (cleanedName.length >= 3) {
            namePart = cleanedName.slice(-3);
        } else if (cleanedName.length > 0) {
            namePart = cleanedName.padEnd(3, 'X').slice(-3);
        } else {
            namePart = 'XYZ'; 
        }

        return `ID: ${namePart}${stableRandomPart}`;
    }, []); 

    const currentGeneratedId = generateStableUniqueId(name);

    // --- Cursor Restoration Utility Function ---
    const restoreCursor = (inputRef, cursorPosRef) => {
        const input = inputRef.current;
        const { start, end } = cursorPosRef.current;

        if (input && start !== null) {
            input.focus(); 
            const newLength = input.value.length;
            const newStart = Math.min(start, newLength);
            const newEnd = Math.min(end, newLength);
            input.setSelectionRange(newStart, newEnd);
        }
        
        cursorPosRef.current = { start: null, end: null };
    };

    // --- Handlers (Capture cursor position before state change) ---
    const handleNameChange = (e) => {
        if (e.target) {
            nameCursorPos.current = { start: e.target.selectionStart, end: e.target.selectionEnd };
        }
        setName(e.target.value);
    };

    const handleTeamChange = (e) => {
        if (e.target) {
            teamCursorPos.current = { start: e.target.selectionStart, end: e.target.selectionEnd };
        }
        setTeam(e.target.value);
    };

    const handleExpiryChange = (e) => {
        if (e.target) {
            expiryCursorPos.current = { start: e.target.selectionStart, end: e.target.selectionEnd };
        }
        setExpiryDate(e.target.value);
    };

    const handleFileChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = (event) => setPhotoUrl(event.target.result);
            reader.onerror = () => setPhotoUrl('https://placehold.co/100x100/333/fff?text=Error');
            reader.readAsDataURL(file);
        }
    };

    const handlePrint = () => {
        window.print();
    };

    // --- EFFECTS: Focus aur Cursor Position ko wapas set karna for all fields ---
    useEffect(() => {
        restoreCursor(nameInputRef, nameCursorPos);
    }, [name]); 

    useEffect(() => {
        restoreCursor(teamInputRef, teamCursorPos);
    }, [team]); 

    useEffect(() => {
        restoreCursor(expiryInputRef, expiryCursorPos);
    }, [expiryDate]); 

    // --- Print Position Calculation Helper (Using Inches) ---
    const calculatePrintPosition = (percent, dimension) => {
        // Standard ID Card dimensions in inches (3.375in x 2.125in)
        const cardWidthIn = 3.375;
        const cardHeightIn = 2.125;
        
        if (dimension === 'width') {
            // Apply percentage relative to card width
            return (cardWidthIn * (percent / 100)).toFixed(3) + 'in';
        } else {
            // Apply percentage relative to card height
            return (cardHeightIn * (percent / 100)).toFixed(3) + 'in';
        }
    };
    
    // --- Helper Components (No change to range/control group) ---
    const RangeControl = ({ label, id, value, onChange, min = 0, max = 100 }) => (
        <>
            <label htmlFor={id}>{label} ({value}%)</label>
            <div className="range-container">
                <input 
                    type="range" 
                    id={id} 
                    min={min} 
                    max={max} 
                    value={value} 
                    onChange={(e) => onChange(e.target.value)}
                />
            </div>
        </>
    );

    const ControlGroup = ({ title, children, className = '' }) => (
        <div className={`control-group ${className}`}>
            <h2>{title}</h2>
            {children}
        </div>
    );
    
    // --- Styles (Embedded CSS) ---
    const globalStyles = `
        /* Import Google Fonts for the chosen families */
        @import url('https://fonts.googleapis.com/css2?family=Roboto:wght@400;700&family=Montserrat:wght@500;800&family=Great+Vibes&display=swap');

        /* Global Variables */
        :root {
            --color-primary: ${CSS_VARS.colorPrimary};
            --color-primary-light: ${CSS_VARS.colorPrimaryLight};
            --color-secondary: ${CSS_VARS.colorSecondary};
            --color-dark-bg: ${CSS_VARS.colorDarkBg};
            --color-card-bg: ${CSS_VARS.colorCardBg};
            --color-text-light: ${CSS_VARS.colorTextLight};
        }

        body {
            font-family: ${CSS_VARS.fontMain};
            background-color: var(--color-dark-bg);
            color: var(--color-text-light);
            margin: 0;
            padding: 20px;
            display: flex;
            justify-content: center;
            align-items: flex-start;
            min-height: 100vh;
            gap: 30px;
            transition: background-color 0.3s ease;
        }

        #container {
            display: flex;
            flex-wrap: wrap;
            gap: 30px;
            width: 95%;
            max-width: 1400px;
            padding: 20px;
        }

        #controls {
            flex: 1 1 400px; 
            background-color: var(--color-card-bg);
            padding: 25px;
            border-radius: 16px;
            box-shadow: 0 10px 30px rgba(0, 0, 0, 0.5), 0 0 50px rgba(138, 43, 226, 0.3);
            max-height: 80vh;
            overflow-y: auto;
        }

        #preview-area {
            flex: 2 1 600px;
            display: flex;
            justify-content: center;
            align-items: center;
            min-height: 400px;
            padding: 20px;
            background-color: rgba(0, 0, 0, 0.2);
            border-radius: 16px;
        }

        h1, h2 {
            color: var(--color-primary-light);
            text-align: center;
            margin-bottom: 20px;
        }

        .control-group {
            margin-bottom: 25px;
            padding: 15px;
            border: 1px solid rgba(138, 43, 226, 0.4);
            border-radius: 10px;
            transition: all 0.3s ease;
        }

        .control-group:hover {
            border-color: var(--color-secondary);
        }

        label {
            display: block;
            margin-bottom: 8px;
            font-weight: 700;
            color: var(--color-text-light);
        }

        input[type="text"], input[type="color"], select, input[type="file"] {
            width: 100%;
            padding: 10px;
            margin-top: 5px;
            border-radius: 6px;
            border: 1px solid var(--color-primary);
            background-color: #333355;
            color: var(--color-text-light);
            box-sizing: border-box;
            transition: border-color 0.3s ease;
        }
        
        #input-id {
            font-size: 1.1em; 
            font-weight: bold; 
            background-color: #553377; 
            border-color: var(--color-secondary);
        }

        input[type="text"]:focus, select:focus {
            border-color: var(--color-secondary);
            outline: none;
            box-shadow: 0 0 8px rgba(255, 105, 180, 0.5);
        }
        
        .range-container {
            display: flex;
            align-items: center;
            gap: 10px;
            margin-top: 8px;
        }
        .range-container input[type="range"] {
            -webkit-appearance: none;
            width: 100%;
            height: 8px;
            background: rgba(255, 255, 255, 0.2);
            border-radius: 4px;
            cursor: pointer;
        }

        .range-container input[type="range"]::-webkit-slider-thumb {
            -webkit-appearance: none;
            appearance: none;
            width: 16px;
            height: 16px;
            border-radius: 50%;
            background: var(--color-primary-light);
            cursor: pointer;
            box-shadow: 0 0 5px rgba(255, 255, 255, 0.5);
            transition: background 0.3s ease;
        }

        .range-container input[type="range"]::-webkit-slider-thumb:hover {
            background: var(--color-secondary);
        }
        
        .position-controls {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 15px;
        }
        .position-controls > div {
            background-color: rgba(255, 255, 255, 0.05);
            padding: 10px;
            border-radius: 8px;
        }

        .position-controls h3 {
            color: var(--color-secondary);
            margin-top: 0;
            font-size: 1em;
            text-align: left;
            border-bottom: 1px solid rgba(255, 105, 180, 0.3);
            padding-bottom: 5px;
            margin-bottom: 10px;
        }

        .btn {
            display: block;
            width: 100%;
            padding: 12px 20px;
            margin-top: 20px;
            border: none;
            border-radius: 8px;
            font-size: 18px;
            font-weight: 700;
            cursor: pointer;
            transition: all 0.3s ease;
            text-align: center;
            text-transform: uppercase;
        }

        .btn-primary {
            background-color: var(--color-primary);
            color: var(--color-text-light);
            box-shadow: 0 4px 15px rgba(138, 43, 226, 0.5);
        }

        .btn-primary:hover {
            background-color: var(--color-primary-light);
            transform: translateY(-2px);
            box-shadow: 0 6px 20px rgba(138, 43, 226, 0.7);
        }

        /* ID Card Styling */
        #id-card {
            width: 540px; 
            height: 340px;
            background-color: var(--color-card-bg);
            border: 5px solid var(--color-primary);
            border-radius: 20px;
            box-shadow: 0 0 40px rgba(138, 43, 226, 0.5), 0 0 10px rgba(0, 0, 0, 0.8) inset;
            position: relative;
            overflow: hidden;
            transition: transform 0.5s cubic-bezier(0.2, 0.8, 0.2, 1.0);
            padding: 20px;
            box-sizing: border-box;
        }

        #id-card:hover {
            transform: scale(1.03) rotateY(2deg);
        }
        
        .card-element {
            position: absolute;
            white-space: nowrap;
            padding: 5px;
            transition: all 0.3s ease-out;
            cursor: default;
            text-shadow: 1px 1px 3px rgba(0, 0, 0, 0.6);
            text-align: center;
            transform: translate(-50%, -50%); /* Centering logic for screen */
        }
        /* Elements that are left/right aligned, only need Y centering on screen */
        .card-element.left-aligned {
            transform: translateY(-50%);
        }

        .template-stripe {
            position: absolute;
            width: 100%;
            height: 50px;
            opacity: 0.7;
        }
        .template-stripe.top-skew { 
            top: 0; 
            transform: skewY(5deg); 
            background: linear-gradient(90deg, var(--color-primary-light), var(--color-secondary));
            clip-path: polygon(0 0, 100% 100%, 100% 0);
        }
        .template-stripe.bottom-skew { 
            bottom: 0; 
            height: 30px; 
            transform: skewY(-5deg); 
            background: linear-gradient(270deg, var(--color-primary), var(--color-secondary)); 
        }

        /* Fixed Element Styles */
        .card-header {
            font-size: 14px;
            font-weight: 500;
            letter-spacing: 2px;
            color: var(--color-secondary);
            text-transform: uppercase;
            opacity: 0.9;
            z-index: 10;
        }

        .card-logo {
            z-index: 15;
            width: 35px;
            height: 35px;
            color: var(--color-secondary);
        }
        
        .card-photo-container {
            width: 100px;
            height: 100px;
            border-radius: 50%;
            overflow: hidden;
            border: 3px solid var(--color-secondary);
            background-color: #333;
            display: flex;
            justify-content: center;
            align-items: center;
            z-index: 11;
        }
        .card-photo {
            width: 100%;
            height: 100%;
            object-fit: cover;
        }

        .card-signature {
            font-size: 12px;
            font-weight: 400;
            text-align: center;
            border-top: 1px solid rgba(255, 255, 255, 0.4);
            padding-top: 5px;
            opacity: 0.8;
            width: 120px;
        }


        /* Responsiveness */
        @media (max-width: 1000px) {
            body { padding: 10px; }
            #container { flex-direction: column; align-items: center; width: 100%; }
            #controls { max-width: 100%; overflow-y: visible; max-height: none; }
            #id-card {
                width: 90vw;
                max-width: 540px;
                height: 57vw;
                max-height: 340px;
            }
            #preview-area { width: 100%; padding: 10px 0; }
        }
        
        /* --- FIX: Print Styles - Using Inches for Fixed Alignment (Single Page) --- */
        @media print {
            /* 1. Browser/Color Settings */
            html, body {
                -webkit-print-color-adjust: exact !important;
                print-color-adjust: exact !important;
                margin: 0 !important;
                padding: 0 !important;
                min-height: 100vh !important;
            }
            
            /* 2. Hide unwanted elements (Controls and unnecessary content) */
            #controls, #container > *:not(#preview-area), .btn { 
                display: none !important;
                visibility: hidden !important;
            }
            
            /* 3. Make the main containers full size for proper centering of the card */
            #container, #preview-area {
                width: 100vw !important;
                height: 100vh !important;
                position: absolute !important;
                top: 0 !important;
                left: 0 !important;
                display: block !important; 
                padding: 0 !important;
                background-color: white !important; /* Set background to white for print paper */
                box-shadow: none !important;
            }
            
            /* 4. ID Card: Set fixed size, centered on the page */
            #id-card {
                /* Dimensions in inches */
                width: 3.375in !important; 
                height: 2.125in !important;
                padding: 0.15in !important; 
                box-sizing: border-box !important;
                
                /* Centering fix: Use fixed position relative to the paper viewport */
                position: fixed !important;
                top: 50% !important; 
                left: 50% !important;
                transform: translate(-50%, -50%) !important;
                
                background-color: ${CSS_VARS.colorCardBg} !important;
                border: 1px solid ${CSS_VARS.colorPrimary} !important;
                
                display: block !important;
                visibility: visible !important;
                page-break-after: avoid !important;
                border-radius: 0.1in !important;
                box-shadow: none !important; 
                overflow: hidden !important;
            }
            
            /* 5. Ensure internal elements are visible and maintain their original display type/positioning */
            #id-card * {
                visibility: visible !important;
                /* Reset display to initial for safe rendering of spans/SVGs/etc. */
                display: initial !important; 
                color: initial !important; 
                box-shadow: none !important;
                transition: none !important;
                text-shadow: none !important;
                opacity: 1 !important;
            }

            /* Re-apply crucial styles that should not be 'initial' */
            .card-element {
                position: absolute !important; 
                /* Re-apply centering transform for elements inside the card */
                transform: translate(-50%, -50%) !important; 
                /* Ensure text alignment stays centered */
                text-align: center !important; 
            }
            .card-element.left-aligned {
                transform: translateY(-50%) !important;
            }
            .card-photo-container, .card-logo, .card-photo, .template-stripe {
                 display: block !important; /* These are structural blocks */
            }
            
            /* --- Fixed Element Dimensions for Print --- */
            .card-photo-container {
                width: 0.7in !important;
                height: 0.7in !important;
                border-width: 0.03in !important;
            }
            .card-logo {
                width: 0.3in !important;
                height: 0.3in !important;
            }
            .card-signature {
                width: 1.2in !important;
            }
            
            /* --- Fixed Element Font Sizes for Print --- */
            .card-element { font-size: 0.1in !important; padding: 0 !important; }
            .card-header { font-size: 0.1in !important; }
            .name-element { font-size: 0.25in !important; }
            .team-element { font-size: 0.15in !important; }
            .id-element, .expiry-element, .card-signature { font-size: 0.1in !important; }

            /* --- FIXED AND DYNAMIC POSITIONING IN INCHES --- */

            /* Logo (Fixed Position) */
            .card-logo {
                top: ${calculatePrintPosition(DEFAULT_LOGO_POS_Y, 'height')} !important;
                left: ${calculatePrintPosition(DEFAULT_LOGO_POS_X, 'width')} !important;
                /* transform: translateY(-50%) from .card-element.left-aligned */
            }

            /* Header Title (Fixed Position) */
            .card-header {
                top: ${calculatePrintPosition(DEFAULT_HEADER_POS_Y, 'height')} !important;
                left: ${calculatePrintPosition(DEFAULT_HEADER_POS_X, 'width')} !important;
            }
            
            /* Photo Container (Fixed Position) */
            .card-photo-container {
                top: ${calculatePrintPosition(DEFAULT_PHOTO_POS_Y, 'height')} !important;
                left: ${calculatePrintPosition(DEFAULT_PHOTO_POS_X, 'width')} !important;
            }

            /* ID - Dynamic Position */
            .id-element {
                top: ${calculatePrintPosition(idPos.y, 'height')} !important;
                left: ${calculatePrintPosition(idPos.x, 'width')} !important;
            }

            /* Name - Dynamic Position */
            .name-element {
                top: ${calculatePrintPosition(namePos.y, 'height')} !important;
                left: ${calculatePrintPosition(namePos.x, 'width')} !important;
            }
            
            /* Team - Dynamic Position */
            .team-element {
                top: ${calculatePrintPosition(teamPos.y, 'height')} !important;
                left: ${calculatePrintPosition(teamPos.x, 'width')} !important;
            }
            
            /* Expiry Date - Dynamic Position */
            .expiry-element {
                top: ${calculatePrintPosition(expiryPos.y, 'height')} !important;
                left: ${calculatePrintPosition(expiryPos.x, 'width')} !important;
            }
            
            /* Signature Line (Fixed Position) */
            .card-signature {
                top: ${calculatePrintPosition(DEFAULT_SIGNATURE_POS_Y, 'height')} !important;
                left: ${calculatePrintPosition(DEFAULT_SIGNATURE_POS_X, 'width')} !important;
            }

            /* Ensure critical colors are respected */
            .card-header { color: var(--color-secondary) !important; }
            .card-photo-container { border-color: var(--color-secondary) !important; }
            .card-signature { border-top-color: rgba(255, 255, 255, 0.8) !important; }
        }
    `;


    return (
        <>
            {/* Embedded Style Tag */}
            <style>{globalStyles}</style>

            <div id="container">
                {/* Controls Panel */}
                <div id="controls">
                    <h1>ID Card Generation</h1>

                    <ControlGroup title="1. Text Content">
                        <label htmlFor="input-name">Participant Name</label>
                        <input 
                            ref={nameInputRef} 
                            type="text" 
                            id="input-name" 
                            value={name} 
                            onChange={handleNameChange} 
                        />

                        <label htmlFor="input-team">College / Team Name</label>
                        <input 
                            ref={teamInputRef} 
                            type="text" 
                            id="input-team" 
                            value={team} 
                            onChange={handleTeamChange} 
                        />
                    </ControlGroup>

                    <ControlGroup title="2. Participant Photo">
                        <label htmlFor="input-photo">Upload Photo (Square Recommended)</label>
                        <input type="file" id="input-photo" accept="image/*" onChange={handleFileChange} />
                    </ControlGroup>
                    
                    <ControlGroup title="3. ID Number & Dates">
                        <label htmlFor="input-id">Participant ID (Auto-Generated)</label>
                        <input 
                            type="text" 
                            id="input-id" 
                            value={currentGeneratedId.replace('ID: ', '')} 
                            readOnly 
                        />

                        <label htmlFor="input-expiry">Expiry Date</label>
                        <input 
                            ref={expiryInputRef} 
                            type="text" 
                            id="input-expiry" 
                            value={expiryDate} 
                            onChange={handleExpiryChange} 
                            placeholder="MM / YYYY" 
                        />

                        <div className="control-group position-controls" style={{ marginBottom: 0 }}>
                            {/* ID Appearance */}
                            <div>
                                <h3>ID Appearance</h3>
                                <label htmlFor="id-font">Font Family</label>
                                <select id="id-font" value={idFont} onChange={(e) => setIdFont(e.target.value)}>
                                    <option value="monospace">Monospace (Code)</option>
                                    <option value="'Montserrat', sans-serif">Montserrat (Bold)</option>
                                    <option value="'Roboto', sans-serif">Roboto (Clean)</option>
                                    <option value="'Great Vibes', cursive">Great Vibes (Script)</option>
                                </select>

                                <label htmlFor="id-color">Text Color</label>
                                <input type="color" id="id-color" value={idColor} onChange={(e) => setIdColor(e.target.value)} />
                            </div>
                            
                            {/* ID Position */}
                            <div>
                                <h3>ID Position (X/Y)</h3>
                                <RangeControl 
                                    label="Vertical Position (Top %)"
                                    id="id-pos-y"
                                    value={idPos.y}
                                    onChange={(y) => setIdPos(prev => ({ ...prev, y: parseInt(y) }))}
                                />
                                <RangeControl 
                                    label="Horizontal Position (Left %)"
                                    id="id-pos-x"
                                    value={idPos.x}
                                    onChange={(x) => setIdPos(prev => ({ ...prev, x: parseInt(x) }))}
                                />
                            </div>
                        </div>
                    </ControlGroup>
                    
                    {/* Positioning and Appearance Controls (Name/Team) */}
                    <ControlGroup title="4. Appearance & Position">
                        <div className="position-controls">
                            {/* Name Controls */}
                            <div>
                                <h3>Name</h3>
                                <label htmlFor="name-font">Font Family</label>
                                <select id="name-font" value={nameFont} onChange={(e) => setNameFont(e.target.value)}>
                                    <option value="'Montserrat', sans-serif">Montserrat (Bold)</option>
                                    <option value="'Roboto', sans-serif">Roboto (Clean)</option>
                                    <option value="'Great Vibes', cursive">Great Vibes (Script)</option>
                                    <option value="monospace">Monospace (Code)</option>
                                </select>

                                <label htmlFor="name-color">Text Color</label>
                                <input type="color" id="name-color" value={nameColor} onChange={(e) => setNameColor(e.target.value)} />
                                
                                <h3 style={{marginTop: '15px'}}>Name Position (X/Y)</h3>
                                <RangeControl 
                                    label="Vertical Position (Top %)"
                                    id="name-pos-y"
                                    value={namePos.y}
                                    onChange={(y) => setNamePos(prev => ({ ...prev, y: parseInt(y) }))}
                                />
                                <RangeControl 
                                    label="Horizontal Position (Left %)"
                                    id="name-pos-x"
                                    value={namePos.x}
                                    onChange={(x) => setNamePos(prev => ({ ...prev, x: parseInt(x) }))}
                                />
                            </div>

                            {/* Team/College Controls */}
                            <div>
                                <h3>Team/College</h3>
                                <label htmlFor="team-font">Font Family</label>
                                <select id="team-font" value={teamFont} onChange={(e) => setTeamFont(e.target.value)}>
                                    <option value="'Roboto', sans-serif">Roboto (Clean)</option>
                                    <option value="'Montserrat', sans-serif">Montserrat (Bold)</option>
                                    <option value="'Great Vibes', cursive">Great Vibes (Script)</option>
                                    <option value="monospace">Monospace (Code)</option>
                                </select>

                                <label htmlFor="team-color">Text Color</label>
                                <input type="color" id="team-color" value={teamColor} onChange={(e) => setTeamColor(e.target.value)} />

                                <h3 style={{marginTop: '15px'}}>Team Position (X/Y)</h3>
                                <RangeControl 
                                    label="Vertical Position (Top %)"
                                    id="team-pos-y"
                                    value={teamPos.y}
                                    onChange={(y) => setTeamPos(prev => ({ ...prev, y: parseInt(y) }))}
                                />
                                <RangeControl 
                                    label="Horizontal Position (Left %)"
                                    id="team-pos-x"
                                    value={teamPos.x}
                                    onChange={(x) => setTeamPos(prev => ({ ...prev, x: parseInt(x) }))}
                                />
                            </div>
                        </div>
                    </ControlGroup>
                    
                    {/* Other Controls */}
                    <ControlGroup title="5. Expiry Position">
                        <div className="position-controls">
                            {/* Expiry Date Position */}
                            <div>
                                <h3>Expiry Date</h3>
                                <RangeControl 
                                    label="Vertical Position (Top %)"
                                    id="expiry-pos-y"
                                    value={expiryPos.y}
                                    onChange={(y) => setExpiryDatePos(prev => ({ ...prev, y: parseInt(y) }))}
                                />
                                <RangeControl 
                                    label="Horizontal Position (Left %)"
                                    id="expiry-pos-x"
                                    value={expiryPos.x}
                                    onChange={(x) => setExpiryDatePos(prev => ({ ...prev, x: parseInt(x) }))}
                                />
                            </div>
                            {/* Signature Position (Fixed for simplicity) */}
                            <div>
                                <h3>Signature Position</h3>
                                 <p style={{fontSize: '0.9em', margin: '0', color: '#ccc'}}>Position is fixed to bottom-right for design stability.</p>
                                 <div style={{height: '50px'}}></div> {/* Spacer */}
                            </div>
                        </div>
                    </ControlGroup>


                    {/* Print Button */}
                    <button className="btn btn-primary" onClick={handlePrint}>
                        Generate Print-Ready Output
                    </button>
                    <p style={{fontSize: '0.9em', textAlign: 'center', color: CSS_VARS.colorSecondary, marginTop: '10px'}}>
                        (Opens browser print dialog)
                    </p>

                </div>

                {/* Live Preview Area */}
                <div id="preview-area">
                    <div id="id-card">
                        {/* Template Design Elements */}
                        <div id="card-template-design">
                            <div className="template-stripe top-skew"></div>
                            <div className="template-stripe bottom-skew"></div>
                        </div>
                        
                        {/* Header Title (Fixed Position) */}
                        <div className="card-element card-header" style={{ top: `${DEFAULT_HEADER_POS_Y}%`, left: `${DEFAULT_HEADER_POS_X}%` }}>
                            OFFICIAL PARTICIPANT CARD
                        </div>

                        {/* Logo (Fixed Position) */}
                        <div className="card-element card-logo left-aligned" style={{ top: `${DEFAULT_LOGO_POS_Y}%`, left: `${DEFAULT_LOGO_POS_X}%` }}>
                            {/* Simple SVG Chip/Circuit Icon */}
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ width: '100%', height: '100%' }}>
                                <rect x="2" y="2" width="20" height="20" rx="2" ry="2"></rect>
                                <path d="M7 7h.01"></path>
                                <path d="M12 12h.01"></path>
                                <path d="M17 17h.01"></path>
                                <path d="M7 17h.01"></path>
                                <path d="M17 7h.01"></path>
                                <path d="M7 12h.01"></path>
                                <path d="M12 7h.01"></path>
                                <path d="M17 12h.01"></path>
                                <path d="M12 17h.01"></path>
                            </svg>
                        </div>

                        {/* Customizable Elements */}
                        
                        {/* Photo (Fixed center-ish position) */}
                        <div 
                            className="card-element card-photo-container" 
                            style={{ top: `${DEFAULT_PHOTO_POS_Y}%`, left: `${DEFAULT_PHOTO_POS_X}%` }}
                        >
                            <img className="card-photo" src={photoUrl} alt="Participant Photo" />
                        </div>
                        
                        {/* Name */}
                        <div 
                            className="card-element name-element" 
                            style={{ top: `${namePos.y}%`, left: `${namePos.x}%`, fontFamily: nameFont, color: nameColor, fontSize: '28px', fontWeight: 800, letterSpacing: '1px', zIndex: 10 }}
                        >
                            {name}
                        </div>
                        
                        {/* Team */}
                        <div 
                            className="card-element team-element" 
                            style={{ top: `${teamPos.y}%`, left: `${teamPos.x}%`, fontFamily: teamFont, color: teamColor, fontSize: '18px', fontWeight: 500, opacity: 0.9, zIndex: 10 }}
                        >
                            {team}
                        </div>

                        {/* ID */}
                        <div 
                            className="card-element id-element" 
                            style={{ top: `${idPos.y}%`, left: `${idPos.x}%`, fontFamily: idFont, color: idColor, fontSize: '16px', fontWeight: 700, letterSpacing: '0.5px', opacity: 0.8, zIndex: 10 }}
                        >
                            {currentGeneratedId}
                        </div>
                        
                        {/* Expiry Date */}
                        <div 
                            className="card-element expiry-element" 
                            style={{ top: `${expiryPos.y}%`, left: `${expiryPos.x}%`, fontSize: '14px', fontWeight: 400, opacity: 0.7, textAlign: 'left' }}
                        >
                            VALID UNTIL: {expiryDate}
                        </div>

                        {/* Signature Line (Fixed Position) */}
                        <div className="card-element card-signature" style={{ top: `${DEFAULT_SIGNATURE_POS_Y}%`, left: `${DEFAULT_SIGNATURE_POS_X}%` }}>
                            Signature of Participant
                        </div>

                    </div>
                </div>
            </div>
        </>
    );
};

export default App;