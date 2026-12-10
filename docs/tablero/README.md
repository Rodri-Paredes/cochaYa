# Tablero de trabajo de cochaYa!

Consulta local del backlog, organizada el 11 de noviembre de 2026.

Desde la raíz del repositorio:

```sh
python3 docs/tablero/serve.py
```

Abrir http://127.0.0.1:5188. La búsqueda incluye títulos, requisitos y códigos CP; cada tarjeta abre su criterio y evidencia completa. El tablero lee `specs/backlog.md` al cargar. Para actualizar tareas, editar ese archivo y recargar. No expone otros archivos ni permite escrituras HTTP.

Las filas cerradas en CI/local pasan a Completado; los cierres automatizados con pruebas físicas por realizar pasan a Verificación. El resto conserva pendientes según el backlog. La fecha de organización del tablero no modifica las fechas de los registros históricos.

## GitHub Projects

El documento establece Scrum como referencia y Kanban como apoyo visual; no obliga a utilizar una marca concreta. El Word actual muestra el tablero local. Solo se debe cambiar esa descripción y su captura después de verificar el proyecto real de GitHub.

El importador usa las tarjetas borrador de Projects, no crea issues ni notifica a colaboradores. Los datos se leen exclusivamente de `specs/backlog.md`; no se suben el Word, imágenes ni credenciales. Crea o reutiliza un proyecto privado y lo vincula a `Rodri-Paredes/cochaYa`.

```sh
# Vista previa, sin acceso a GitHub
python3 docs/tablero/importar-github.py

# Comprobar acceso, sin modificar GitHub
python3 docs/tablero/importar-github.py --check

# Importar y verificar las tarjetas
python3 docs/tablero/importar-github.py --apply
```

Requiere GitHub CLI autenticado y permisos de repositorio privado y Projects. Si falta sesión, usar `gh auth login`; si falta el permiso de Projects, revisar y autorizar `gh auth refresh -s project` en la cuenta correspondiente. No pegar tokens en el script.

Al terminar, abrir la URL que imprime el script. En la vista elegir **Board** y **Group by → Estado del backlog**, y guardar. La CLI importa contenido y estados; la disposición visual de la vista se configura en GitHub.

Se conservan las tarjetas existentes y sus cambios remotos. Un título del backlog identifica una tarea mediante una marca estable: renombrarlo cambia esa identidad, por lo que debe conciliarse manualmente antes de reimportar. El script no elimina tarjetas. Si una escritura falla, repetir la ejecución: detecta las tarjetas creadas y completa las que todavía no tienen estado. No ejecutar dos importaciones simultáneas.

Documentación oficial: https://cli.github.com/manual/gh_project_item-create y https://cli.github.com/manual/gh_project_link.

## Tablero remoto configurado

El 11/11/2026 se ejecutó el importador sobre el proyecto privado 3 y se verificaron 22 tarjetas. Después `python3 docs/tablero/configurar-github-board.py` creó la vista Board y alineó Status con los estados del backlog: Pendiente 7, Verificación 10, Completado 5. La vista comprobada en GitHub es https://github.com/users/Rodri-Paredes/projects/3/views/2. Una captura real de esa vista se conserva en `docs/evidencias/2026-11-11-capturas-gestion/github-projects-real.jpg` y se incorpora al Word más reciente.
