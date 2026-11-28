> [!definition] Data, statistics & statistical models
> - **Descriptive vs. inferential:** descriptive statistics summarize observed data; statistical inference starts with a model for the random process and uses observations to learn about it.
> - **Statistic:** any quantity computable from the observations, such as the sample mean $\bar x = (x_1 + \cdots + x_n)/n$.
> - **Model & parameters:** a model specifies a family of distributions for the observations, with parameters indexing the members of that family.

> [!formula] Joint density & likelihood (independent sample)
> For independent observations $x_1, \ldots, x_n$ drawn from a density $f(x \mid \theta)$:
> $$
> \prod_{i=1}^{n} f(x_i \mid \theta)
> $$
> - Viewed as a function of the observations (fixed $\theta$): **joint density**.
> - Viewed as a function of $\theta$ (observed $x_i$ held fixed): **likelihood** of the data.

> [!tip] Continuous vs. discrete observations
> - **Continuous data:** form the product from densities $f(x_i \mid \theta)$.
> - **Discrete data:** use probability masses in the product.
