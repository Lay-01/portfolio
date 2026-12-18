(function () {
  try {
    var stored = localStorage.getItem('theme');
    var shouldBeLight = stored !== 'dark';
    if (shouldBeLight) document.documentElement.classList.add('light');
  } catch (e) {}
})();
