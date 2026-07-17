# Methodology

## Approach
1. Downloaded the shared vendor sheet as CSV and loaded it into a local working directory.
2. Parsed each vendor name and annual spend to classify it into a practical department.
3. Added a concise one-line vendor description and a strategic recommendation for each record.
4. Aggregated spend by department to surface the highest-impact cost-reduction opportunities.

## Tools used
- Python 3 with the standard library (`csv`, `re`, `collections`, `pathlib`)
- Local CSV output files for reuse in Google Sheets

## Prompts / logic used
- "Classify each vendor into a department using vendor name and spend."
- "Write a concise vendor description that reflects likely business purpose."
- "Choose one action: Terminate, Consolidate, or Optimize."
- "Rank opportunities by annual spend and potential savings."

## Validation and quality checks
- Verified that the output files were created successfully and contained non-empty rows.
- Reviewed the top-spend vendors to confirm that the recommendations matched the spend profile.
- Evidence: total processed spend is 7,887,359 USD and the highest-spend vendor is Salesforce Uk Ltd-Uk at 3,117,226 USD.
