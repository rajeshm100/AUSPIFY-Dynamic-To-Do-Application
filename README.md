# AUSPIFY Dynamic To-Do Application

A to-do app built with HTML, CSS, and JavaScript. Tasks and preferences are saved in the browser using localStorage.

## Links

- [GitHub repository](https://github.com/rajeshm100/AUSPIFY-Dynamic-To-Do-Application)
- [Live demo](https://rajeshm100.github.io/AUSPIFY-Dynamic-To-Do-Application/)

## Features

- Add, edit, complete, and delete tasks
- Set task priorities to Low, Medium, or High
- Filter tasks by completion status
- Sort visible tasks by priority or original order
- Clear completed tasks
- Switch between light and dark themes
- View a live task counter and filter-specific empty messages

## Screenshots

### Light mode

![To-do app in light mode](screenshots/light-mode.png)

### Dark mode

![To-do app in dark mode](screenshots/dark-mode.png)

## Project structure

```text
AUSPIFY-Dynamic-To-Do-Application/
├── index.html             # Application markup
├── style.css              # Styles and themes
├── script.js              # Task logic and localStorage
├── README.md              # Project documentation
└── screenshots/           # Optional screenshots
    ├── light-mode.png
    └── dark-mode.png
```

## Technologies

- **HTML5** — application structure and accessible controls
- **CSS3** — layout, styling, and themes
- **JavaScript** — task management, filtering, and sorting
- **localStorage** — browser-based persistence
- **GitHub Pages** — static-site deployment

## Getting started

Clone the repository:

```bash
git clone https://github.com/rajeshm100/AUSPIFY-Dynamic-To-Do-Application.git
cd AUSPIFY-Dynamic-To-Do-Application
```

Open `index.html` in your browser. Keep `index.html`, `style.css`, and `script.js` in the same directory.

## Storage

Tasks, priorities, the selected filter, and the theme persist between visits in the same browser. The sort selection resets to Original order when the page is reloaded.

Data is stored locally and does not automatically sync between devices.

## Deployment

This application is deployed using GitHub Pages.

- [Live demo](https://rajeshm100.github.io/AUSPIFY-Dynamic-To-Do-Application/)

To deploy your own copy:

1. Push the project files to a GitHub repository.
2. Open the repository and go to **Settings > Pages**.
3. Under **Build and deployment**, select **Deploy from a branch**.
4. Select the branch containing the app and the folder containing `index.html` (usually `/ (root)`), then click **Save**.
5. Once deployment completes, open the URL shown in the Pages settings.
