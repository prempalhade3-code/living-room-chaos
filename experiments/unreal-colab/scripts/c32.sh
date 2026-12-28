sed -n '5340,5386p' /content/run_a.txt | grep -vE '^ - ' | cut -c1-260
grep -n -m6 -E 'Error|Ensure|check\(' /content/run_a.txt | cut -c1-240
