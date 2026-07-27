"""Document reconstruct tool — rebuild documents preserving structure after translation."""

import logging
import os
import copy
from typing import Any

logger = logging.getLogger(__name__)


class DocumentReconstructTool:
    """Reconstruct documents from translated segments, preserving original structure.

    Works with the output format of document_parse. Takes the original document as
    a template and replaces text content with translated segments while keeping
    formatting, styles, and layout intact.
    """

    async def execute(
        self,
        original_path: str,
        segments: list[dict],
        output_path: str,
        output_format: str | None = None,
    ) -> dict:
        """Reconstruct a document with translated segments.

        Args:
            original_path: Path to the original document (used as template).
            segments: List of translated segments with matching IDs from parse.
            output_path: Path for the output translated document.
            output_format: Output format (docx, pdf, html, md, pptx). Auto-detected if None.

        Returns:
            Dict with output path and reconstruction stats.
        """
        if not os.path.exists(original_path):
            return {"error": f"Original file not found: {original_path}", "status": "not_found"}

        if output_format is None:
            ext = os.path.splitext(output_path)[1].lower()
            output_format = {
                ".docx": "docx",
                ".pdf": "pdf",
                ".html": "html",
                ".md": "md",
                ".pptx": "pptx",
            }.get(ext, "docx")

        # Build segment lookup by ID
        segment_map = {seg["id"]: seg for seg in segments}

        # Determine input format from original
        input_ext = os.path.splitext(original_path)[1].lower()
        input_format = {
            ".docx": "docx",
            ".pdf": "pdf",
            ".html": "html",
            ".md": "md",
            ".pptx": "pptx",
        }.get(input_ext, "docx")

        reconstructors = {
            "docx": self._reconstruct_docx,
            "html": self._reconstruct_html,
            "md": self._reconstruct_markdown,
            "pptx": self._reconstruct_pptx,
        }

        reconstructor = reconstructors.get(output_format)
        if not reconstructor:
            return {
                "error": f"Unsupported output format: {output_format}. "
                         f"Supported: {list(reconstructors.keys())}",
                "status": "unsupported",
            }

        try:
            # Ensure output directory exists
            os.makedirs(os.path.dirname(output_path) or ".", exist_ok=True)

            result = reconstructor(original_path, segment_map, output_path)
            result["output_path"] = output_path
            result["output_format"] = output_format
            result["status"] = "success"
            return result
        except Exception as exc:
            logger.error("Failed to reconstruct document: %s", exc)
            return {"error": str(exc), "status": "error"}

    def _reconstruct_docx(self, original_path: str, segment_map: dict, output_path: str) -> dict:
        """Reconstruct a DOCX file with translated segments."""
        from docx import Document

        doc = Document(original_path)
        segment_idx = 0
        translated_count = 0

        # Replace paragraph text
        for para in doc.paragraphs:
            if not para.text.strip():
                continue
            if segment_idx in segment_map and segment_map[segment_idx].get("translatable"):
                translated_text = segment_map[segment_idx].get("text", para.text)
                # Preserve formatting by replacing runs
                if para.runs:
                    # Keep first run's formatting, set text there, clear others
                    para.runs[0].text = translated_text
                    for run in para.runs[1:]:
                        run.text = ""
                else:
                    para.text = translated_text
                translated_count += 1
            segment_idx += 1

        # Replace table cell text
        for table in doc.tables:
            for row in table.rows:
                for cell in row.cells:
                    text = cell.text.strip()
                    if text and segment_idx in segment_map:
                        translated_text = segment_map[segment_idx].get("text", text)
                        # Clear existing paragraphs and add translated text
                        for p in cell.paragraphs:
                            for run in p.runs:
                                run.text = ""
                        if cell.paragraphs:
                            if cell.paragraphs[0].runs:
                                cell.paragraphs[0].runs[0].text = translated_text
                            else:
                                cell.paragraphs[0].text = translated_text
                        translated_count += 1
                    segment_idx += 1

        doc.save(output_path)
        return {"translated_segments": translated_count}

    def _reconstruct_html(self, original_path: str, segment_map: dict, output_path: str) -> dict:
        """Reconstruct an HTML file with translated segments."""
        with open(original_path, "r", encoding="utf-8") as f:
            content = f.read()

        # Simple replacement strategy: iterate through segments and replace
        # In production, this would use proper HTML parsing to preserve structure
        translated_count = 0
        for seg_id, seg in segment_map.items():
            if seg.get("translatable") and seg.get("original_text"):
                # Replace original text with translated text
                original = seg["original_text"]
                translated = seg["text"]
                if original in content:
                    content = content.replace(original, translated)
                    translated_count += 1

        with open(output_path, "w", encoding="utf-8") as f:
            f.write(content)

        return {"translated_segments": translated_count}

    def _reconstruct_markdown(self, original_path: str, segment_map: dict, output_path: str) -> dict:
        """Reconstruct a Markdown file with translated segments."""
        with open(original_path, "r", encoding="utf-8") as f:
            lines = f.readlines()

        output_lines = []
        segment_idx = 0
        translated_count = 0

        for line in lines:
            stripped = line.strip()

            if stripped.startswith("#"):
                # Heading
                if segment_idx in segment_map and segment_map[segment_idx].get("translatable"):
                    level = len(stripped) - len(stripped.lstrip("#"))
                    translated_text = segment_map[segment_idx]["text"]
                    output_lines.append("#" * level + " " + translated_text + "\n")
                    translated_count += 1
                else:
                    output_lines.append(line)
                segment_idx += 1
            elif not stripped:
                output_lines.append(line)
            else:
                # Paragraph text
                if segment_idx in segment_map and segment_map[segment_idx].get("translatable"):
                    translated_text = segment_map[segment_idx]["text"]
                    output_lines.append(translated_text + "\n")
                    translated_count += 1
                else:
                    output_lines.append(line)
                segment_idx += 1

        with open(output_path, "w", encoding="utf-8") as f:
            f.writelines(output_lines)

        return {"translated_segments": translated_count}

    def _reconstruct_pptx(self, original_path: str, segment_map: dict, output_path: str) -> dict:
        """Reconstruct a PPTX file with translated segments."""
        from pptx import Presentation

        prs = Presentation(original_path)
        segment_idx = 0
        translated_count = 0

        for slide in prs.slides:
            for shape in slide.shapes:
                if shape.has_text_frame:
                    for para in shape.text_frame.paragraphs:
                        text = para.text.strip()
                        if text and segment_idx in segment_map:
                            translated_text = segment_map[segment_idx]["text"]
                            # Replace text while preserving formatting
                            if para.runs:
                                para.runs[0].text = translated_text
                                for run in para.runs[1:]:
                                    run.text = ""
                            translated_count += 1
                        segment_idx += 1

                if shape.has_table:
                    for row in shape.table.rows:
                        for cell in row.cells:
                            text = cell.text.strip()
                            if text and segment_idx in segment_map:
                                translated_text = segment_map[segment_idx]["text"]
                                cell.text = translated_text
                                translated_count += 1
                            segment_idx += 1

        prs.save(output_path)
        return {"translated_segments": translated_count}