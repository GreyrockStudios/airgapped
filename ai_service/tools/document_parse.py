"""Document parse tool — extract structured content from DOCX/PDF/HTML/MD/PPTX files."""

import logging
import os
from typing import Any

logger = logging.getLogger(__name__)


class DocumentParseTool:
    """Parse documents and extract structured content.

    Supports: DOCX, PDF, HTML, MD, PPTX.
    Returns structured segments with type markers for translation/reconstruction.
    """

    async def execute(
        self,
        file_path: str,
        file_type: str | None = None,
    ) -> dict:
        """Parse a document and extract its structured content.

        Args:
            file_path: Path to the document file.
            file_type: Document type (docx, pdf, html, md, pptx). Auto-detected if not provided.

        Returns:
            Dict with parsed segments, metadata, and structure info.
        """
        if not os.path.exists(file_path):
            return {"error": f"File not found: {file_path}", "status": "not_found"}

        if file_type is None:
            file_type = self._detect_type(file_path)

        parsers = {
            "docx": self._parse_docx,
            "pdf": self._parse_pdf,
            "html": self._parse_html,
            "md": self._parse_markdown,
            "pptx": self._parse_pptx,
        }

        parser = parsers.get(file_type)
        if not parser:
            return {
                "error": f"Unsupported file type: {file_type}. Supported: {list(parsers.keys())}",
                "status": "unsupported",
            }

        try:
            result = parser(file_path)
            result["file_path"] = file_path
            result["file_type"] = file_type
            result["status"] = "success"
            return result
        except Exception as exc:
            logger.error("Failed to parse %s: %s", file_path, exc)
            return {"error": str(exc), "status": "error"}

    @staticmethod
    def _detect_type(file_path: str) -> str:
        """Auto-detect document type from file extension."""
        ext = os.path.splitext(file_path)[1].lower()
        return {
            ".docx": "docx",
            ".doc": "docx",
            ".pdf": "pdf",
            ".html": "html",
            ".htm": "html",
            ".md": "md",
            ".markdown": "md",
            ".pptx": "pptx",
            ".ppt": "pptx",
        }.get(ext, "unknown")

    def _parse_docx(self, file_path: str) -> dict:
        """Parse a DOCX file using python-docx."""
        from docx import Document

        doc = Document(file_path)
        segments = []
        segment_id = 0

        # Extract styles/metadata
        metadata = {
            "title": doc.core_properties.title or "",
            "author": doc.core_properties.author or "",
            "created": str(doc.core_properties.created) if doc.core_properties.created else "",
            "modified": str(doc.core_properties.modified) if doc.core_properties.modified else "",
        }

        # Parse paragraphs
        for para in doc.paragraphs:
            if not para.text.strip():
                continue

            style_name = para.style.name.lower() if para.style else "normal"
            segment_type = "heading" if "heading" in style_name else "paragraph"
            level = 1
            if "heading" in style_name:
                try:
                    level = int(style_name.replace("heading", "").strip())
                except ValueError:
                    level = 1

            segments.append({
                "id": segment_id,
                "type": segment_type,
                "level": level if segment_type == "heading" else None,
                "text": para.text,
                "style": style_name,
                "translatable": segment_type in ("paragraph", "heading"),
            })
            segment_id += 1

        # Parse tables
        for table_idx, table in enumerate(doc.tables):
            for row_idx, row in enumerate(table.rows):
                for cell_idx, cell in enumerate(row.cells):
                    text = cell.text.strip()
                    if text:
                        segments.append({
                            "id": segment_id,
                            "type": "table_cell",
                            "table_index": table_idx,
                            "row": row_idx,
                            "column": cell_idx,
                            "text": text,
                            "translatable": True,
                        })
                        segment_id += 1

        return {
            "segments": segments,
            "metadata": metadata,
            "total_segments": segment_id,
        }

    def _parse_pdf(self, file_path: str) -> dict:
        """Parse a PDF file using PyMuPDF."""
        import fitz  # pymupdf

        doc = fitz.open(file_path)
        segments = []
        segment_id = 0
        metadata = {
            "title": doc.metadata.get("title", ""),
            "author": doc.metadata.get("author", ""),
            "pages": len(doc),
        }

        for page_num in range(len(doc)):
            page = doc[page_num]
            blocks = page.get_text("dict", flags=fitz.TEXT_PRESERVE_WHITESPACE)["blocks"]

            for block in blocks:
                if block["type"] == 0:  # Text block
                    for line in block["lines"]:
                        text = " ".join([span["text"] for span in line["spans"]]).strip()
                        if text:
                            # Detect heading by font size
                            font_sizes = [span["size"] for span in line["spans"] if span["text"].strip()]
                            avg_size = sum(font_sizes) / len(font_sizes) if font_sizes else 12
                            is_heading = avg_size > 14

                            segments.append({
                                "id": segment_id,
                                "type": "heading" if is_heading else "paragraph",
                                "level": 2 if is_heading else None,
                                "text": text,
                                "page": page_num + 1,
                                "font_size": round(avg_size, 1),
                                "translatable": True,
                            })
                            segment_id += 1

                elif block["type"] == 1:  # Image block
                    segments.append({
                        "id": segment_id,
                        "type": "image",
                        "page": page_num + 1,
                        "bbox": list(block["bbox"]),
                        "translatable": False,
                    })
                    segment_id += 1

        doc.close()
        return {
            "segments": segments,
            "metadata": metadata,
            "total_segments": segment_id,
        }

    def _parse_html(self, file_path: str) -> dict:
        """Parse an HTML file."""
        from html.parser import HTMLParser

        with open(file_path, "r", encoding="utf-8") as f:
            content = f.read()

        segments = []
        segment_id = 0

        class HTMLSegmentParser(HTMLParser):
            def __init__(self):
                super().__init__()
                self.current_tag = None
                self.current_text = ""

            def handle_starttag(self, tag, attrs):
                heading_tags = {"h1": 1, "h2": 2, "h3": 3, "h4": 4, "h5": 5, "h6": 6}
                if tag in heading_tags or tag in ("p", "li", "td", "th", "span", "a"):
                    self.current_tag = tag

            def handle_endtag(self, tag):
                if self.current_tag == tag and self.current_text.strip():
                    heading_tags = {"h1": 1, "h2": 2, "h3": 3, "h4": 4, "h5": 5, "h6": 6}
                    seg_type = "heading" if tag in heading_tags else "paragraph"
                    segments.append({
                        "id": segment_id,
                        "type": seg_type,
                        "level": heading_tags.get(tag),
                        "text": self.current_text.strip(),
                        "tag": tag,
                        "translatable": True,
                    })
                self.current_tag = None
                self.current_text = ""

            def handle_data(self, data):
                self.current_text += data

        parser = HTMLSegmentParser()
        parser.feed(content)

        return {
            "segments": segments,
            "metadata": {"format": "html"},
            "total_segments": len(segments),
        }

    def _parse_markdown(self, file_path: str) -> dict:
        """Parse a Markdown file."""
        with open(file_path, "r", encoding="utf-8") as f:
            lines = f.readlines()

        segments = []
        segment_id = 0
        current_para = []

        for line in lines:
            stripped = line.strip()

            # Heading
            if stripped.startswith("#"):
                # Flush paragraph
                if current_para:
                    text = " ".join(current_para).strip()
                    if text:
                        segments.append({
                            "id": segment_id,
                            "type": "paragraph",
                            "text": text,
                            "translatable": True,
                        })
                        segment_id += 1
                    current_para = []

                level = len(stripped) - len(stripped.lstrip("#"))
                text = stripped.lstrip("#").strip()
                if text:
                    segments.append({
                        "id": segment_id,
                        "type": "heading",
                        "level": level,
                        "text": text,
                        "translatable": True,
                    })
                    segment_id += 1

            # Empty line = paragraph break
            elif not stripped:
                if current_para:
                    text = " ".join(current_para).strip()
                    if text:
                        segments.append({
                            "id": segment_id,
                            "type": "paragraph",
                            "text": text,
                            "translatable": True,
                        })
                        segment_id += 1
                    current_para = []

            else:
                current_para.append(stripped)

        # Flush remaining paragraph
        if current_para:
            text = " ".join(current_para).strip()
            if text:
                segments.append({
                    "id": segment_id,
                    "type": "paragraph",
                    "text": text,
                    "translatable": True,
                    "translatable": True,
                })

        return {
            "segments": segments,
            "metadata": {"format": "markdown"},
            "total_segments": len(segments),
        }

    def _parse_pptx(self, file_path: str) -> dict:
        """Parse a PPTX file using python-pptx."""
        from pptx import Presentation

        prs = Presentation(file_path)
        segments = []
        segment_id = 0
        metadata = {
            "slides": len(prs.slides),
        }

        for slide_idx, slide in enumerate(prs.slides):
            for shape in slide.shapes:
                if shape.has_text_frame:
                    for para in shape.text_frame.paragraphs:
                        text = para.text.strip()
                        if text:
                            is_title = (
                                shape.placeholder is not None
                                and shape.placeholder.type is not None
                                and shape.placeholder.type.idx == 1
                            )
                            segments.append({
                                "id": segment_id,
                                "type": "title" if is_title else "slide_text",
                                "slide": slide_idx + 1,
                                "text": text,
                                "translatable": True,
                            })
                            segment_id += 1

                if shape.has_table:
                    for row in shape.table.rows:
                        for cell in row.cells:
                            text = cell.text.strip()
                            if text:
                                segments.append({
                                    "id": segment_id,
                                    "type": "table_cell",
                                    "slide": slide_idx + 1,
                                    "text": text,
                                    "translatable": True,
                                })
                                segment_id += 1

        return {
            "segments": segments,
            "metadata": metadata,
            "total_segments": segment_id,
        }