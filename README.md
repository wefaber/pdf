# pdf

Comando `pdf` de WeFaber: une las imágenes PNG/JPG de una carpeta en un solo PDF, con orden numérico jerárquico (`1, 1.1, 1.2, 2, ...`).

```bash
pdf            # pide la ruta
pdf "<ruta>"   # sin preguntar
pdf --update   # actualiza el comando global instalado (git fetch + merge --ff-only)
```

Instalar fuera de la PC:

```bash
bun add -g github:wefaber/pdf
```
