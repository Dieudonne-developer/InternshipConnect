#!/bin/bash

echo "========================================"
echo "Internship Connect Rwanda Timeline Generator"
echo "========================================"
echo

echo "Installing dependencies..."
npm install docx

echo
echo "Generating timeline document..."
node generate-timeline-docx.js

echo
echo "========================================"
echo "Document generation completed!"
echo "Check for the .docx file in this directory."
echo "========================================"





