// The OS course owns the document, keyboard shortcuts and hash navigation.
// Load only one set of global styles and handlers per page.
if (location.pathname.replace(/\/+$/, '') === '/os') {
  import('./os/course')
} else {
  import('./main')
}
