const tables = document.querySelectorAll('.table');
const area = document.getElementById('restaurant-area');

let draggedTable = null;

tables.forEach(table => {
  table.addEventListener('dragstart', dragStart);
  table.addEventListener('dragend', dragEnd);
});

area.addEventListener('dragover', dragOver);
area.addEventListener('drop', drop);

function dragStart(e) {
  draggedTable = this;
  setTimeout(() => this.style.opacity = '0.5', 0);
}

function dragEnd() {
  this.style.opacity = '1';
  draggedTable = null;
}

function dragOver(e) {
  e.preventDefault();
}

function drop(e) {
  e.preventDefault();
  if (!draggedTable) return;

  // Calcula a posição relativa ao container
  const rect = area.getBoundingClientRect();
  const x = e.clientX - rect.left - (draggedTable.offsetWidth / 2);
  const y = e.clientY - rect.top - (draggedTable.offsetHeight / 2);

  draggedTable.style.left = `${x}px`;
  draggedTable.style.top = `${y}px`;

  // Verifica mesas próximas
  const DRAG_THRESHOLD = 100;
  const groupedTables = [draggedTable];

  tables.forEach(table => {
    if (table === draggedTable) return;

    const tableX = parseInt(table.style.left) || 0;
    const tableY = parseInt(table.style.top) || 0;
    const distance = Math.sqrt(Math.pow(x - tableX, 2) + Math.pow(y - tableY, 2));

    if (distance < DRAG_THRESHOLD) {
      groupedTables.push(table);
    }
  });

  // Agrupamento
  if (groupedTables.length > 1) {
    groupedTables.sort((a, b) => parseInt(a.style.left) - parseInt(b.style.left));

    const startX = parseInt(groupedTables[0].style.left);
    const startY = parseInt(groupedTables[0].style.top);

    groupedTables.forEach((table, index) => {
      // Salva posição original apenas se não existir
      if (!table.dataset.originalPos) {
        table.dataset.originalPos = JSON.stringify({
          left: table.style.left,
          top: table.style.top
        });
      }

      table.style.left = `${startX + index * 60}px`;
      table.style.top = `${startY}px`;
      table.classList.add('grouped');
    });
  } else {
    draggedTable.classList.remove('grouped');
  }
}
