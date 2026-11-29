"""Generate the application's WebP assets from the retained image originals.

Requires Pillow with WebP support: python -m pip install Pillow
Run from the project root: python scripts/optimize-images.py
Limits include at least 3x the current desktop display resolution.
"""

from collections import defaultdict
import hashlib
import json
from pathlib import Path

from PIL import Image, ImageChops, ImageOps


ROOT = Path(__file__).resolve().parents[1]
ASSETS = ROOT / "src/assets"
SOURCES = {
    **{f"warehouse-switch/imgImage{number}.png": (960, 960) for number in range(236, 241)},
    **{f"{name}.png": (192, 192) for name in (
        "raw0_0", "raw1_0", "raw2_0", "raw3_0", "raw4_0", "raw4_1",
        "raw4_4", "raw4_5", "raw4_8", "wh4_imgAsusDualFanGraphicsCardRender2",
    )},
    **{f"{name}.png": (768, 768) for name in (
        "remaining1_imgWhiteMercedesStyleSprinterVanSideProfile2",
        "remaining1_imgWhiteAtegoBoxTruckProfile1",
        "remaining1_imgMercedesBenzActrosSideProfile1",
    )},
    "top0_imgAvatar.png": (192, 192),
}


def main():
    groups = defaultdict(list)
    for name, limit in SOURCES.items():
        source = ASSETS / name
        groups[(hashlib.sha256(source.read_bytes()).hexdigest(), limit)].append(source)

    rows = []
    replacements = {}
    for (_, limit), sources in groups.items():
        source = sources[0]
        output = source.with_suffix(".webp")
        with Image.open(source) as original:
            image = ImageOps.exif_transpose(original)
            original_size = image.size
            image.thumbnail(limit, Image.Resampling.LANCZOS)
            image.save(output, "WEBP", quality=88, method=6, exact=True)

            # Verify the encoded file, dimensions, and lossless transparency.
            with Image.open(output) as decoded:
                decoded.load()
                assert decoded.format == "WEBP" and decoded.size == image.size
                if "A" in image.getbands():
                    assert "A" in decoded.getbands()
                    assert ImageChops.difference(image.getchannel("A"), decoded.getchannel("A")).getbbox() is None

        assert output.stat().st_size < source.stat().st_size
        for alias in sources:
            replacements[alias.relative_to(ASSETS).as_posix()] = output.relative_to(ASSETS).as_posix()
        rows.append({
            "sources": [p.relative_to(ROOT).as_posix() for p in sources],
            "output": output.relative_to(ROOT).as_posix(),
            "original_dimensions": original_size,
            "optimized_dimensions": image.size,
            "original_bytes": source.stat().st_size,
            "optimized_bytes": output.stat().st_size,
        })

    for component in (ROOT / "src/components").iterdir():
        if component.suffix not in (".ts", ".tsx", ".css"):
            continue
        contents = component.read_bytes()
        updated = contents
        for source, output in replacements.items():
            updated = updated.replace(f"../assets/{source}".encode(), f"../assets/{output}".encode())
        if updated != contents:
            component.write_bytes(updated)

    before = sum(row["original_bytes"] for row in rows)
    after = sum(row["optimized_bytes"] for row in rows)
    report = {"original_bytes": before, "optimized_bytes": after,
              "reduction_percent": round((1 - after / before) * 100, 2), "images": rows}
    report_path = ROOT / "artifacts/image-optimization.json"
    report_path.parent.mkdir(exist_ok=True)
    report_path.write_text(json.dumps(report, indent=2) + "\n", encoding="utf-8")
    print(f"{len(rows)} WebP assets: {before:,} -> {after:,} bytes ({report['reduction_percent']}% smaller)")
    for row in rows:
        print(f"{row['output']}: {row['original_bytes']:,} -> {row['optimized_bytes']:,} bytes")


if __name__ == "__main__":
    main()
