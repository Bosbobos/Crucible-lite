> [!definition] Maximum likelihood & log-likelihood
> - **MLE:** a parameter value at which the likelihood attains its maximum over the parameter space.
> - **Log-likelihood invariance:** on the part of the parameter space where the likelihood is positive, taking its logarithm preserves all maximizers.
> - **Independent observations:** the log likelihood is a sum of log densities or log probability masses.

> [!trap] Interior candidates & verification
> - Taking the logarithm preserves maximizers only where the likelihood is **positive**.
> - Differentiating the log likelihood can locate an **interior candidate**, which must still be verified to maximize the likelihood on the parameter space.

> [!formula] Parameter-dependent support: $U(a,b)$
> For independent observations from $U(a,b)$ with density $1/(b-a)$ on $[a,b]$, the likelihood is:
> $$
> \begin{cases}
> (b-a)^{-n} & \text{if every } x_i \in [a,b], \\[4pt]
> 0 & \text{otherwise.}
> \end{cases}
> $$
> - Over feasible intervals $[a,b]$, $(b-a)^{-n}$ increases as $b - a$ decreases.
> - For a sample with distinct minimum and maximum, the shortest interval containing the observations has endpoints $\min_i x_i$ and $\max_i x_i$.
