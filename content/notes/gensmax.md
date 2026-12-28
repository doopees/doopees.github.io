+++
title = "GenSMax and the cost of overlapping windows"
topic = "Parallel algorithms"
description = "How two scans and a shared maximum reduce the cost of filtering four windows from 56 comparisons to 28."
repository = "https://github.com/doopees/gensmax"
date = "2026-12-26T12:00:00-05:00"
math = true
draft = false
+++

Suppose I want the largest of 15 consecutive numbers. I need 14 comparisons. Now I slide the window four places to the right. Eleven numbers are still in the window. How much of the previous work can I keep?

Keeping just the maximum can leave me stuck. If it was among the four numbers that dropped out, I have no way to tell which of the remaining eleven is largest. In GenSMax, I keep a few intermediate maxima and compute several outputs together.

## Four windows, two scans

Number the samples from 0 to 26. The four windows begin at 0, 4, 8 and 12. I scan the first window backwards and the last one forwards. Along the way I save the maxima of the shorter intervals I’ll need.

{{< figure src="/windows.svg" alt="Four overlapping windows with a shared core of three samples" caption="All four windows contain samples 12, 13 and 14, shown in copper." >}}

Take the second window, samples 4 through 18. The backward scan gives me the maximum over 4 through 14. The forward scan gives me the maximum over 12 through 18. One comparison combines them. Counting samples 12 through 14 twice is harmless because taking the maximum of a value with itself leaves it unchanged.

The third window works the same way. The two scans cost 14 comparisons each, and the two interior windows cost one more each. That gives **30 comparisons**, down from 56 for four independent reductions.

## What the remainder tells us

Write the window length as $n = qs + r$, where $s$ is the stride and $0 \le r < s$. A complete group has $q+1$ windows. The last starts at $qs$, so the first and last windows share exactly $r$ samples.

Here, $15=3\times4+3$. GenSMax+ computes the maximum of those three shared samples once and uses it to initialize both scans. That saves two more comparisons, bringing the total to **28**. If the remainder is zero or one, there is no comparison to save this way.

## Does less work mean less time?

In a paired experiment, I looked at 30 cases where GenSMax+ saved comparisons. It ran faster than GenSMax in both runs in 26 cases on the CPU and just 11 on the GPU. The comparison count alone cannot explain the difference.

A separate benchmark compared the base algorithm with cuDNN and PyTorch. On an RTX 2060, GenSMax beat both in both runs for 47 of 88 configurations. The timings cover only forward pooling on GPU-resident FP32 data. They exclude transfers and training.

See the [author manuscript](https://github.com/doopees/gensmax/releases/download/v1.0.1/GenSMax.pdf) (not peer-reviewed) for the derivation and the [repository](https://github.com/doopees/gensmax) for the code, measurements and reproducibility guide.
