# CSS Layout Studio

Explore, customize, and learn CSS layouts in a live visual editor. Start with a ready-made example, switch between Flexbox and Grid, and see how your changes affect the page as you work.

## What you can do

- **Explore layout examples** for apps, content pages, marketing sections, commerce, galleries, and more.
- **Try Flexbox and CSS Grid** versions of layouts to compare different approaches.
- **Select elements in the live preview** and inspect their layout properties.
- **Adjust styles visually** with the inspector, or edit the HTML and CSS directly.
- **Test different screen sizes** using the preview's device controls and resizable viewport where available.
- **Copy your code or export a folder** to use the result in another project.
- **Switch between light and dark themes** to suit your workspace.

## Try it online

**[Open CSS Layout Studio](https://moyarich.github.io/css-layout-studio/)** in your browser to explore and edit layouts without installing anything.

## Run it locally

You'll need [Node.js](https://nodejs.org/) and npm installed.

1. Download or clone this repository.
2. Open a terminal in the project folder.
3. Install dependencies and start the editor:

   ```bash
   npm install
   npm run dev
   ```

4. Open the local URL printed in your terminal.

## Using the editor

1. **Choose an example.** Browse the layout library and open a design you want to explore.
2. **Pick an approach.** Where available, switch between the Flexbox and Grid implementations.
3. **Select an element.** Click a region of the live preview or choose it from the document outline.
4. **Experiment with the layout.** Use the inspector to change supported properties and see the preview update.
5. **Edit the source when you need more control.** Open the HTML or CSS source editor to make changes directly.
6. **Check responsiveness.** Use the available viewport presets or resize the preview to see how the layout behaves at different widths.
7. **Take your work with you.** Use **Copy code** or **Export folder** in the editor's header.

Changes to the preview are reflected as you edit. If a particular CSS rule is not available in the visual inspector, you can still edit it in the CSS source editor.

## Learn by experimenting

Not sure where to begin? Open a simple layout and try changing the number of Grid columns, the spacing between items, or the Flexbox alignment. Watch the live preview to understand how each setting changes the arrangement.

You can also compare Flexbox and Grid versions of the same example to see different ways to build a similar layout.

## Run a production build

To build the project locally:

```bash
npm run build
```

To preview the built site:

```bash
npm run preview
```

## More information

- [Preset guide](presets/README.md) — details about how layout examples are organized and authored.
- [Report a problem or suggest an improvement](https://github.com/moyarich/css-layout-studio/issues).

CSS Layout Studio is an interactive workspace for experimenting with real HTML and CSS—not just viewing static layout diagrams.
