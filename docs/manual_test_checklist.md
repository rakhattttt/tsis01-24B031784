# Manual user test (to be done with one other person)

Tester: a person other than me (name or initials only, with their permission). Device: their own phone, and my laptop with a different browser (Edge or Firefox) if possible. Time: about 10 minutes. I watch and write down what happens; I do not help unless they are stuck for more than 1 minute.

Site: https://r24b031784.xo.je

| ID | Task for the tester (say it in their language) | Expected | What happened (write it) | PASS/FAIL |
| --- | --- | --- | --- | --- |
| M-01 | "Open the site on your phone and switch it to Kazakh." | finds KK without help; all text Kazakh | | |
| M-02 | "Find which school Rakhat finished." | reaches Education in ≤ 2 taps; reads School No. 72, Shymkent | | |
| M-03 | "Switch to Russian and find Rakhat's hobbies." | Activities page in Russian | | |
| M-04 | "Send Rakhat a message, but first press Send with empty fields." | sees error messages in Russian; then the mail app opens with the message | | |
| M-05 | "Is anything hard to read, cut off or overlapping on your phone?" | nothing cut off; no sideways scrolling | | |
| M-06 | Open the site in a second browser (Edge/Firefox/Safari) on desktop | same look, Kazakh letters ә ғ қ ң ө ұ ү һ і shown correctly | | |
| M-07 | "Is anything in the Kazakh or Russian text wrong or strange?" | list any wording problems | | |

After the test: write each problem as a defect (D-xx) in `04_testing.md`, fix it, and note the fix in `tests.csv`.
