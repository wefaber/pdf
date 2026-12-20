# pdf

Comando global. Une las imagenes PNG/JPG de una carpeta en un solo PDF.

## Uso

```bash
pdf                      # pide la ruta de entrada
pdf "C:\ruta\a\carpeta"  # sin preguntar
```

## Salida

`<carpeta>/PDF/<nombre-carpeta>.pdf` (se sobrescribe si ya existe).

## Orden

Numerico jerarquico, tomado de los numeros del nombre del archivo:
`1` < `1.1` < `1.2` < `2` < `2.1` < `10`. Sin modos alternativos por ahora.

## Notas

- Cada pagina tiene el tamano en pixeles de su imagen (1 px = 1 pt).
- Las imagenes se embeben con pdf-lib: se conserva el color y la transparencia de los PNG; no se aplica compresion extra a JPG.

## Instalacion

```bash
cd E:\Proyectos\_tools\pdf
bun install
bun add -g file:E:/Proyectos/_tools/pdf
```
