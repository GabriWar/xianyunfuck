const select = document.getElementById('columns');

chrome.storage.sync.get({ columns: 1 }, (data) => {
  select.value = data.columns;
});

select.addEventListener('change', () => {
  chrome.storage.sync.set({ columns: Number(select.value) });
});
