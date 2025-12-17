# Persona AI - Chat with AI Personalities

A modern, sleek AI persona chat application with a beautiful dark theme interface. Create and chat with different AI personalities tailored to your needs.

## Features

### Core Features
- **Multiple AI Personas** - Pre-built personas including Best Friend, Career Mentor, Emotional Support, and Life Coach
- **Create Custom Personas** - Build your own AI personalities with custom names, roles, and traits
- **Real-time Chat** - Smooth chat interface with typing indicators and message animations
- **Memory Bank** - Save important details that personas can remember across conversations
- **Persistent Storage** - All data saved locally in your browser

### UI/UX Features
- **Dark Theme** - Beautiful dark mode interface optimized for comfortable viewing
- **Responsive Design** - Works on desktop, tablet, and mobile devices
- **Smooth Animations** - Message slides, typing indicators, and modal transitions
- **Toast Notifications** - Non-intrusive feedback for actions

### Personas Included
1. **Kai** (Best Friend) - Friendly, supportive, casual conversations
2. **Athena** (Career Mentor) - Professional guidance and career advice
3. **Seraphina** (Emotional Support) - Empathetic listening and emotional help
4. **Sage** (Life Coach) - Goal-setting and personal development

## Getting Started

### Option 1: Open Directly
Simply open `index.html` in any modern web browser.

### Option 2: Using a Local Server
```bash
# Using Python 3
python -m http.server 8000

# Using Node.js (with http-server installed)
npx http-server
```

Then navigate to `http://localhost:8000`

## Usage

1. **Select a Persona** - Click on any persona in the left sidebar to start chatting
2. **Send Messages** - Type in the message box and press Enter or click send
3. **Create Persona** - Click "+ Create Persona" to add your own AI personality
4. **Edit Persona** - Hover over a persona and click the edit icon
5. **Clear Chat** - Use the trash icon in the chat header to clear conversation
6. **Add Memories** - Click "Memory Bank" to add facts personas should remember
7. **Adjust Settings** - Configure sound, response speed, and more

## Quick Actions
- **Say Hello** - Start with a greeting
- **Ask for Help** - Request assistance
- **Get Advice** - Ask for guidance

## Keyboard Shortcuts
- `Enter` - Send message
- `Escape` - Close modals

## Technical Details

### Built With
- HTML5
- CSS3 (CSS Variables, Flexbox, Grid)
- Vanilla JavaScript (ES6+)
- Font Awesome Icons

### File Structure
```
PersonaAI/
├── index.html      # Main HTML structure
├── styles.css      # Dark theme styling
├── app.js          # Application logic
└── README.md       # Documentation
```

### Browser Support
- Chrome (recommended)
- Firefox
- Safari
- Edge

### Data Storage
All data is stored in browser's localStorage:
- `personaAI_personas` - Persona configurations
- `personaAI_messages` - Chat histories
- `personaAI_memories` - Memory bank entries
- `personaAI_settings` - User preferences

## Customization

### Adding New Response Templates
Edit the `responseTemplates` object in `app.js` to add new response patterns for different persona roles.

### Changing Theme Colors
Modify the CSS variables in `:root` selector in `styles.css`:
```css
--accent-primary: #6366f1;
--bg-primary: #0a0f1a;
/* etc... */
```

## Screenshots

The application features:
- Left sidebar with persona list
- Center panel showing selected persona details
- Right chat panel with message history
- Modals for creating/editing personas, settings, and memory bank

## License

MIT License - Feel free to use and modify as needed.

## Acknowledgments

Inspired by modern AI chat interfaces and persona-based conversation systems.

---

**Enjoy chatting with your AI personas!**
