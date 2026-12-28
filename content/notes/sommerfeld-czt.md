+++
title = "SommerfeldCZT.jl and a grid of 100,000 integrals"
topic = "Numerical analysis"
description = "How equally spaced evaluation points turn a family of oscillatory integrals into a convolution, and what a timing comparison can tell us."
repository = "https://github.com/doopees/SommerfeldCZT.jl"
date = "2026-12-26T12:00:00-05:00"
math = true
draft = false
+++

What changes when you need the value of an integral at 100,000 points instead of one? For the oscillatory integrals I work with, the spacing of those points matters as much as their number.

Consider this simple model for the integrals that arise in electromagnetics and radar.

$$
I(x)=\int_0^K f(k)\,e^{-ikx}\,dk
$$

For a single value of $x$, I can pass the integrand to an adaptive quadrature routine. For a whole grid, the simplest approach is to repeat that call at every point. Each call then has to discover for itself where the integrand needs more samples.

## Where the chirp comes from

Take uniformly spaced evaluation points $x_j=x_0+j\Delta x$ and quadrature nodes $k_m=m\Delta k$. Absorb the quadrature weights, the samples of $f$ and the phase at $x_0$ into coefficients $a_m$. The remaining sum has a particularly useful form, with $\theta=\Delta k\,\Delta x$.

$$
S_j=\sum_m a_m e^{-i\theta mj}
$$

The trick is the elementary identity

$$
2mj=m^2+j^2-(j-m)^2
$$

It splits the phase into three factors. One depends only on the input index $m$, one only on the output index $j$, and the third only on their difference. The factors with quadratic phase are called chirps.

$$
S_j=e^{-i\theta j^2/2}\sum_m\left(a_m e^{-i\theta m^2/2}\right)e^{i\theta(j-m)^2/2}
$$

The sum is now a convolution. With suitable zero padding, FFTs evaluate it for the whole grid at once. This is the idea behind the chirp-Z step in [SommerfeldCZT.jl](https://github.com/doopees/SommerfeldCZT.jl), my Julia implementation of the adaptive method of [Li, Liu and Franke](https://doi.org/10.1109/8.121603).

## Reading the benchmark

In one experiment I used $f(k)=e^{-0.1k}\cos(10k)$, with $K=50$ and 100,000 equally spaced values of $x$ between 0.1 and 10. The median time was about 129 ms for one CZT iteration and 11.58 s for pointwise QuadGK with a relative tolerance of $10^{-3}$.

The ratio is about 89, but the two settings do not establish equal accuracy. The chirp identity is exact for the discrete sum. How well that sum approximates the integral is a separate question.

A useful next experiment would measure the time each method needs to meet the same error target. For this particular integrand, expanding the cosine into two complex exponentials gives an analytic reference at every point on the grid.

[Read the benchmark script](https://github.com/doopees/SommerfeldCZT.jl/blob/main/examples/benchmark_scaling.jl)
