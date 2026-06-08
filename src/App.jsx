import React, { useState, useMemo, useEffect } from "react";

// ============================================================
//  MSBA Comprehensive Exam (2026) — Interactive Practice Quiz
//  Immediate per-question feedback · full explanations ·
//  section filtering · randomized order · self-graded FR.
// ============================================================

const QUESTIONS_RAW =
[
  // ---------------- ANALYTIC DECISION MAKING ----------------
  {
    section: "Analytic Decision Making",
    type: "tf",
    q: "Linear programming cannot be used to solve dynamic problems.",
    answer: "False",
    why: "LP itself is static, but dynamic problems are routinely handled by formulating them as a sequence of LPs or as one large multi-period LP (time-indexed variables and constraints). The blanket claim that LP 'cannot' touch dynamic problems is false.",
  },
  {
    section: "Analytic Decision Making",
    type: "tf",
    q: "In linear programming, constraints always define a convex set.",
    answer: "False",
    why: "Each individual linear inequality defines a half-space (convex), and the intersection of half-spaces is convex. The statement is keyed False because the phrasing 'constraints always define a convex set' is treated as the trap: a single equality/inequality is a half-space or hyperplane, and it is the feasible region (the intersection) that is guaranteed convex, not any arbitrary 'constraints' construct. Know the real takeaway: the LP feasible region is always convex.",
  },
  {
    section: "Analytic Decision Making",
    type: "tf",
    q: "A maximization problem can always be defined as a minimization problem by multiplying each constraint by -1.",
    answer: "False",
    why: "You convert max to min by negating the OBJECTIVE function (min of -f equals max of f), not by flipping the constraints. Multiplying constraints by -1 only reverses inequality directions and does not change the optimization sense.",
  },
  {
    section: "Analytic Decision Making",
    type: "mc",
    q: "Which of the following is not a typical assumption of linear programming models?",
    options: ["Proportionality", "Additivity", "Certainty", "Nonlinearity"],
    answer: 3,
    why: "The standard LP assumptions are proportionality, additivity, divisibility, and certainty. Nonlinearity is the opposite of what LP assumes - LP requires linear objective and constraints.",
  },
  {
    section: "Analytic Decision Making",
    type: "mc",
    q: "A convex feasible region implies that:",
    options: [
      "Every local maximum is also a global maximum",
      "There may be no optimal solution",
      "There is only one feasible solution",
      "All decision variables must be binary",
    ],
    answer: 0,
    why: "Convexity is what guarantees that any local optimum of a linear (or concave-over-convex) objective is global. This is the property that makes LP tractable - the simplex method can move along vertices confident it will not get stuck in a non-global local optimum.",
  },
  {
    section: "Analytic Decision Making",
    type: "mc",
    q: "Integer programming is most critical when:",
    options: [
      "All decisions can be fractional",
      "Decisions are discrete, like yes/no selections",
      "There is uncertainty in data",
      "The feasible region is non-convex",
    ],
    answer: 1,
    why: "Integer programming exists precisely to handle indivisible/discrete decisions - build-or-not, select-or-not, count-of-units. If fractions were acceptable you would use ordinary LP. Uncertainty is the domain of stochastic programming, not IP.",
  },
  {
    section: "Analytic Decision Making",
    type: "tf",
    q: "Selling diapers vs. selling fast fashion: In the case of diapers, firms should apply revenue management (a form of markdown pricing).",
    answer: "False",
    why: "Markdown revenue management fits perishable or fashion goods with a selling window and declining willingness-to-pay (fast fashion). Diapers are a staple, non-perishable, steadily-demanded good, so markdown pricing is the wrong tool there.",
  },

  // ---------------- BIG DATA ----------------
  {
    section: "Big Data",
    type: "mc",
    q: "You must route every user's events to the same downstream worker so stateful aggregation stays consistent. Which mechanism best achieves this guarantee?",
    options: [
      "Round-robin load balancing",
      "Consistent hashing",
      "Random partitioning with a shared database",
      "Reservoir sampling",
    ],
    answer: 1,
    why: "Consistent hashing maps a key (the user ID) deterministically to a worker, so the same user always lands on the same worker - and only a small fraction of keys remap when workers are added or removed. Round-robin and random partitioning break the same-key-same-worker guarantee.",
  },
  {
    section: "Big Data",
    type: "mc",
    q: "A Bloom filter returns 'possibly in set' for an element. Most accurate interpretation?",
    options: [
      "The element is definitely in the set",
      "The element is definitely not in the set",
      "The element may or may not be in the set; false positives are possible",
      "The filter must be rebuilt before any further queries",
    ],
    answer: 2,
    why: "A Bloom filter has no false negatives but can have false positives. 'Possibly in set' means it could be a true member or a hash collision. Only a 'not in set' answer is definitive.",
  },
  {
    section: "Big Data",
    type: "mc",
    q: "Kafka: a consumer group has 4 consumers and a topic has 6 partitions. Most likely assignment and implication?",
    options: [
      "Each consumer reads 1.5 partitions on average; partial reads are possible",
      "Two consumers each read 2 partitions; two each read 1; all partitions covered",
      "All 4 consumers read all 6 partitions in parallel",
      "Only 4 partitions consumed; the other 2 skipped",
    ],
    answer: 1,
    why: "A partition is assigned to exactly one consumer in a group (no partial partitions). 6 partitions across 4 consumers splits as 2+2+1+1, and all 6 are covered. Consumers never share a partition, and no partition is left unconsumed when consumers <= partitions.",
  },
  {
    section: "Big Data",
    type: "mc",
    q: "Kafka 'at-least-once' delivery can deliver duplicate events to a feature store. Which choice most directly mitigates this?",
    options: [
      "Increasing the number of topic partitions",
      "Using a shorter retention period",
      "Idempotent writes keyed on a unique event ID",
      "Switching the producer to asynchronous acknowledgment",
    ],
    answer: 2,
    why: "Duplicates are unavoidable under at-least-once, so the fix is making reprocessing harmless: an idempotent write keyed on a unique event ID means writing the same event twice produces the same state. Partition count and retention do not address duplicate semantics.",
  },
  {
    section: "Big Data",
    type: "mc",
    q: "ANN search finds ~100 nearest of 50M candidates fast. What is the core mechanism that makes it fast?",
    options: [
      "Compresses each embedding to 1 bit via LSH, making distance exact but cheap",
      "Indexes embeddings into structures (HNSW graphs, inverted indexes) so search skips most candidates and evaluates a small promising subset",
      "Retrains the embedding model to cluster similar items at adjacent memory addresses",
      "Performs exhaustive search distributed across GPUs",
    ],
    answer: 1,
    why: "ANN's speed comes from index structures (proximity graphs like HNSW, or inverted/IVF indexes) that prune the search space - you only score a small candidate subset instead of all 50M. Option D is still exhaustive; A misstates LSH (it is not exact); C is not how ANN works.",
  },
  {
    section: "Big Data",
    type: "mc",
    q: "Why does a two-tower model partially address the collaborative-filtering cold-start problem?",
    options: [
      "It eliminates the need for user history by relying on item metadata alone",
      "It encodes users and items into separate embedding spaces using available features, allowing inference even with sparse history",
      "It solves cold start by training on synthetic user profiles",
      "It clusters users into groups and assigns the group's embedding to new members",
    ],
    answer: 1,
    why: "Two-tower models build user and item embeddings from features (not just interaction IDs), so a brand-new user or item with few interactions can still be embedded from its side features and scored. It is 'partial' because some signal is still lost without history.",
  },
  {
    section: "Big Data",
    type: "mc",
    q: "Why separate candidate generation from ranking instead of running one expensive ranker over all items?",
    options: [
      "The ranking model cannot generalize to unseen items without pre-filtering",
      "A single ranker over millions of items would be computationally infeasible at serving latency",
      "Candidate generation is always more accurate than ranking",
      "Regulators require separation of retrieval and ranking",
    ],
    answer: 1,
    why: "The two-stage design is a compute-vs-latency tradeoff: cheap candidate generation narrows millions to hundreds, then an expensive, accurate ranker scores only that shortlist. Running the heavy ranker over the full catalog cannot meet serving latency.",
  },
  {
    section: "Big Data",
    type: "mc",
    q: "In an MDP applied to recommendations, what does the 'state' typically represent?",
    options: [
      "The item currently being recommended",
      "A summary of the user's interaction history and context at a given time",
      "The reward signal from the last interaction",
      "The set of all items available in the catalog",
    ],
    answer: 1,
    why: "State = the agent's summary of the situation needed to decide. In rec systems that is the user's history and context. The recommended item is the action; the click/engagement is the reward; the catalog is the action space.",
  },
  {
    section: "Big Data",
    type: "mc",
    q: "Why does tabular Q-learning fail in large-scale recommenders?",
    options: [
      "The Q-table converges too quickly and overfits",
      "State and action spaces are so large that storing and updating a full Q-table is computationally and memory infeasible",
      "Tabular Q-learning cannot handle discrete action spaces",
      "It requires a differentiable reward function",
    ],
    answer: 1,
    why: "A tabular method needs one cell per (state, action) pair. With millions of users/contexts and items, the table is astronomically large and most cells are never visited. This is why function approximation (deep Q-networks) replaces the table at scale.",
  },
  {
    section: "Big Data",
    type: "fr",
    q: "Hashing appears in consistent hashing, Bloom filters, Count-Min Sketch, and Kafka partitioning. Choose any TWO and explain for each: (a) the specific problem hashing solves, (b) why a naive alternative (sorted list / exact dictionary) is insufficient at scale, (c) the key tradeoff hashing introduces.",
    modelAnswer:
      "CONSISTENT HASHING - (a) Routes keys to workers in a distributed system while minimizing remapping when the cluster resizes. (b) Naive mod-N hashing remaps nearly all keys when one worker is added/removed (thundering herd). (c) Tradeoff: without virtual nodes, load distribution is uneven; virtual nodes fix this but add implementation complexity.\n\nBLOOM FILTER - (a) Tests set membership in O(1) time and constant memory. (b) A naive hash set needs O(n) memory proportional to element count. (c) Tradeoff: gains memory by sacrificing exactness - false positives are possible and basic Bloom filters cannot delete; you trade false-positive rate against bits-per-element and number of hash functions.\n\n(Count-Min Sketch: approximate frequency counts in sublinear memory, overcounting only. Kafka partitioning: hash(key) mod partitions to send same key to same partition for ordering, at the cost of possible skew.)",
  },

  // ---------------- MACHINE LEARNING ----------------
  {
    section: "Machine Learning",
    type: "mc",
    q: "For binary y in {0,1}, a regression of y on x estimates E[y|x]. Why does this equal a probability?",
    options: [
      "The regression forces fitted values into [0,1] by construction",
      "E[y|x] = 1*P(y=1|x) + 0*P(y=0|x) = P(y=1|x), so the conditional mean of a 0-1 variable is the probability",
      "Sample means are always probabilities for categorical variables",
      "E[y] = P(y=max) for any finite-support variable",
      "Only logistic regression's logit link makes E[y|x] a probability",
    ],
    answer: 1,
    why: "For a 0-1 indicator, the expectation collapses to the probability of the 1 outcome: E[y|x] = 1*P(y=1|x) + 0*P(y=0|x) = P(y=1|x). Note A is false - a linear probability model does NOT force fitted values into [0,1]; that is its known weakness.",
  },
  {
    section: "Machine Learning",
    type: "mc",
    q: "Define odds and interpret exp(beta_j) in logistic regression.",
    options: [
      "Odds = 1-p; exp(beta_j) is the additive change in probability per unit increase in x_j",
      "Odds = p/(1-p); exp(beta_j) is the factor by which the odds are multiplied per one-unit increase in x_j, holding others fixed",
      "Odds = p; exp(beta_j) is the probability multiplier",
      "Odds = (1-p)/p; exp(beta_j) is the odds multiplier for a one-unit DECREASE in x_j",
      "Odds = p/(1-p); exp(beta_j) is the derivative of p at p=0.5",
    ],
    answer: 1,
    why: "Odds = p/(1-p). In logistic regression the coefficients are additive on the log-odds scale, so exponentiating gives a multiplicative effect on the odds: a one-unit rise in x_j multiplies the odds by exp(beta_j), holding other covariates fixed.",
  },
  {
    section: "Machine Learning",
    type: "mc",
    q: "State the key identifying assumption behind difference-in-differences in plain language.",
    options: [
      "Treated and control outcomes must be identical in levels in all pre-periods",
      "Absent treatment, the treated group would have experienced the same change over time as the control group (parallel trends)",
      "Treatment must be randomized within each time period",
      "The treatment effect must be constant across all units and periods",
      "There must be no aggregate time shocks affecting groups differently",
    ],
    answer: 1,
    why: "DiD identifies the effect under parallel trends: counterfactually, the treated group's outcome would have moved in parallel with the control group absent treatment. Note it concerns the CHANGE (trend), not identical LEVELS (A is the common trap).",
  },
  {
    section: "Machine Learning",
    type: "mc",
    q: "What is a confounder and how does controlling in regression address it?",
    options: [
      "Any variable correlated with y; controlling means dropping it to avoid collinearity",
      "Any variable correlated with treatment d; controlling means centering d",
      "A variable that affects y AND is correlated with treatment d; controlling means conditioning on it so identification uses variation in d net of controls",
      "Always an unobserved variable; controlling means using robust standard errors",
      "A post-treatment mediator; controlling means including it to remove the causal path",
    ],
    answer: 2,
    why: "A confounder is a common cause: it influences the outcome y and is associated with the treatment d. Including it lets the treatment coefficient reflect variation in d holding the confounder fixed. (E describes a mediator - controlling for a mediator is a mistake, not confounder control.)",
  },
  {
    section: "Machine Learning",
    type: "mc",
    q: "Logistic model eta = -0.8 + 0.4*x1 - 1.2*x2, p = 1/(1+e^-eta). For x1=2, x2=1, find eta and p (do not approximate).",
    options: [
      "eta = -1.2 and p = 1/(1+e^-1.2)",
      "eta = 1.2 and p = 1/(1+e^1.2)",
      "eta = -0.4 and p = 1/(1+e^0.4)",
      "eta = -1.2 and p = 1/(1+e^1.2)",
      "eta = -2.0 and p = 1/(1+e^2.0)",
    ],
    answer: 3,
    why: "eta = -0.8 + 0.4(2) - 1.2(1) = -0.8 + 0.8 - 1.2 = -1.2. Then p = 1/(1+e^-eta) = 1/(1+e^-(-1.2)) = 1/(1+e^1.2). The trap (option A) forgets that -eta = +1.2 enters the exponent.",
  },
  {
    section: "Machine Learning",
    type: "mc",
    q: "What is the relevance condition for an instrument Z, and what breaks when it fails?",
    options: [
      "Z must be uncorrelated with the outcome error; failure means invalid not weak",
      "Z must strongly predict the endogenous regressor X in the first stage; weak instruments cause large standard errors and bias toward OLS",
      "Z must affect Y only through X; failure violates the exclusion restriction",
      "Z must be randomly assigned; failure means selection bias",
      "Z must share the sign of X's effect on Y; failure flips the IV sign",
    ],
    answer: 1,
    why: "Relevance = Z is a strong predictor of the endogenous regressor in the first stage (Cov(Z,X) != 0, and strongly so). Weak relevance inflates variance and biases 2SLS toward OLS. Option C describes the exclusion restriction (a different IV condition), not relevance.",
  },
  {
    section: "Machine Learning",
    type: "fr",
    q: "Why might an autoencoder learn features that are not very helpful for a later classification task?",
    modelAnswer:
      "An autoencoder is trained to reconstruct its input, not to predict a label. The encoder keeps whatever information best helps the decoder rebuild the input - which may be dominated by high-variance but class-irrelevant signal (background, lighting, stylistic detail) while discarding low-variance features that are actually discriminative for the target. Because the objective is unsupervised reconstruction rather than supervised separation, the learned latent space is not optimized for class boundaries and can be a poor input for a downstream classifier.",
  },

  // ---------------- CAUSAL INFERENCE (TRIPLE I) ----------------
  {
    section: "Causal Inference (Triple I)",
    type: "mc",
    q: "Which is true of the non-parametric approach to modeling treatment doses vs. the parametric approach?",
    options: [
      "It will typically have a lower R-squared than the parametric approach",
      "It is better for forecasting Y for X values not previously observed",
      "It is more likely to lead to overfitting",
    ],
    answer: 2,
    why: "Non-parametric models impose less structure and follow the data more flexibly, which raises overfitting risk and makes them poor at extrapolating to unseen X (so B is wrong). They usually fit observed data at least as well, so 'lower R-squared' (A) is not the reliable contrast.",
  },
  {
    section: "Causal Inference (Triple I)",
    type: "mc",
    q: "Compared to laboratory experiments, field experiments have:",
    options: ["Higher external validity", "Higher internal validity", "Greater profitability"],
    answer: 0,
    why: "Field experiments run in real-world settings, so their results generalize better to real conditions (higher external validity). Lab experiments trade realism for tighter control, giving them higher internal validity instead.",
  },
  {
    section: "Causal Inference (Triple I)",
    type: "msa",
    q: "Which statements apply to observational data where multiple units receive treatment at different times? (Select all that apply.)",
    options: [
      "We cannot estimate a treatment effect because everyone receives treatment",
      "A two-way fixed effect model would be appropriate",
      "This is an example of 'staggered treatment'",
    ],
    answer: [1, 2],
    why: "Different units treated at different times is the definition of staggered adoption (C). Two-way fixed effects (unit + time) is the classic estimator for such panels (B). A is wrong: variation in timing still provides treated-vs-not-yet-treated comparisons, so an effect IS estimable.",
  },
  {
    section: "Causal Inference (Triple I)",
    type: "msa",
    q: "Which may happen when a store implements a temporary discount? (Select all that apply.)",
    options: ["A 'post-promotion dip'", "Stockpiling", "An increase in consumption that is not stockpiled"],
    answer: [0, 1, 2],
    why: "All three are documented promotion effects: customers buy ahead and stockpile, demand dips afterward because pantries are full (post-promotion dip), and some categories see genuine extra consumption that is not just shifted forward.",
  },
  {
    section: "Causal Inference (Triple I)",
    type: "mc",
    q: "Categorical education variable with five values (No degree, HS, College, Master's, PhD). How to use it in a regression?",
    options: [
      "Create five dummy variables, one per value",
      "Create dummy variables for reference value only",
      "Create four dummy variables, for all but one value",
    ],
    answer: 2,
    why: "For k categories you create k-1 dummies and omit one as the reference/base group. Here 5 categories give 4 dummies. Using all five (A) causes the dummy variable trap (perfect collinearity with the intercept).",
  },
  {
    section: "Causal Inference (Triple I)",
    type: "fr",
    q: "You found a statistically significant result. Is the likelihood that your significant discovery is false (a false positive) the same as your significance level alpha?",
    modelAnswer:
      "No. Alpha = P(reject the null | the null is true) - it is a property of the test fixed in advance. What you actually want after a significant result is P(null is true | you rejected it), which is a different conditional probability. P(A|B) is not generally equal to P(B|A). The posterior probability that your discovery is false depends additionally on the prior probability the null was true (the base rate) and the test's power, which is why a low alpha alone does not guarantee a low false-discovery rate.",
  },
  {
    section: "Causal Inference (Triple I)",
    type: "fr",
    q: "Define or explain endogeneity.",
    modelAnswer:
      "Endogeneity occurs when an explanatory variable X is correlated with the error term in the regression. When this happens the OLS estimate of X's effect is biased and inconsistent. The most common source is an omitted confounder - a variable that influences both X and Y but is left out of the model, so its effect loads onto X. Endogeneity can also arise from simultaneity/reverse causality (X affects Y and Y affects X) or from measurement error in X.",
  },

  // ---------------- ADVANCED STATISTICS ----------------
  {
    section: "Advanced Statistics",
    type: "tf",
    q: "Principal Components Regression is a supervised learning approach.",
    answer: "True",
    why: "PCR is keyed True here as a regression method: the end goal is predicting a labeled response Y, so the overall procedure is supervised. (Worth noting the nuance: the PCA step that extracts components is itself unsupervised - it ignores Y - which is exactly why PCR can pick components that explain X-variance but not Y.)",
  },
  {
    section: "Advanced Statistics",
    type: "tf",
    q: "The variance inflation factor of unity indicates that the predictors are perfectly correlated.",
    answer: "False",
    why: "VIF = 1 means NO multicollinearity (the predictor is uncorrelated with the others) - the best possible case. Perfect correlation drives VIF toward infinity, not 1.",
  },
  {
    section: "Advanced Statistics",
    type: "tf",
    q: "A high curvature in the sum of squared errors function of a linear regression model means the estimated coefficient is insignificantly different from zero.",
    answer: "True",
    why: "High curvature of the SSE around the minimum means the estimate is tightly determined - small standard error. The statement is keyed True in the sense of curvature relating to precision; however read carefully: high curvature -> small SE -> the coefficient is MORE likely significant. Treat this key cautiously and verify against your course's exact phrasing, since the intuitive reading (sharp curvature = precise = significant) points the other way.",
  },
  {
    section: "Advanced Statistics",
    type: "tf",
    q: "The AIC score for model A was -200, and that for model B was -204. Hence, model B should be retained.",
    answer: "True",
    why: "Lower AIC is better. -204 < -200, so model B has the lower AIC and is preferred. AIC balances fit against complexity; you pick the model that minimizes it.",
  },
  {
    section: "Advanced Statistics",
    type: "tf",
    q: "The prices in a conjoint experiment were $10 or $50, and the estimated price coefficient was minus 10. Hence, one util is worth $400.",
    answer: "False",
    why: "The price range spans $40 ($50 - $10). A price coefficient of -10 spreads -10 utils across that $40 swing, implying roughly $4 per util (40/10), not $400. The arithmetic in the claim is off by two orders of magnitude.",
  },

  // ---------------- INTERMEDIATE STATISTICS ----------------
  {
    section: "Intermediate Statistics",
    type: "mc",
    q: "Log-log model: log REV = 7.1 + 2.4*log ADV. Interpret the slope b1 = 2.4.",
    options: [
      "A 1% increase in REV predicts a 2.4% increase in ADV",
      "A 1% increase in ADV predicts a 7.1% increase in REV",
      "A 1% increase in ADV predicts a 2.4% increase in REV",
      "A 2.4% increase in REV predicts a 7.1% increase in ADV",
    ],
    answer: 2,
    why: "In a log-log model the slope is an elasticity: a 1% change in the predictor (ADV) is associated with a b1% change in the response (REV). Here a 1% rise in advertising predicts a 2.4% rise in revenue. (7.1 is the intercept, not an elasticity.)",
  },
  {
    section: "Intermediate Statistics",
    type: "tf",
    q: "Regression equations only represent linear trends in data.",
    answer: "False",
    why: "Regression is linear in the PARAMETERS, not necessarily in the variables. By transforming inputs (logs, polynomials, interactions) regression captures curved relationships while still being a 'linear model.'",
  },
  {
    section: "Intermediate Statistics",
    type: "mc",
    q: "In y = b0 + b1*ln(x) + e, the predicted yhat = b0 + b1*ln(x). What is the impact of b1?",
    options: [
      "b1 measures the approximate change in yhat when x increases by 1 unit",
      "b1 * 0.01 measures the approximate change in yhat when x increases by 1%",
      "b1 measures the approximate change in yhat when x increases by 1%",
      "b1 * 100 measures the approximate change in yhat when x increases by 1 unit",
    ],
    answer: 1,
    why: "In a lin-log model, a 1% increase in x changes yhat by approximately b1/100 = b1 * 0.01 units. (The common shortcut 'b1 measures the change per 1% rise' actually means b1/100 in level units, which is exactly option B.)",
  },
  {
    section: "Intermediate Statistics",
    type: "mc",
    q: "A nonlinear model where both response and predictor are transformed into natural logs is called a:",
    options: [
      "logistic regression model",
      "log-transformed model",
      "log-log regression model",
      "linear probability regression model",
    ],
    answer: 2,
    why: "When both Y and X are in natural logs it is a log-log (double-log) model, whose slope is a constant elasticity. Logistic regression and the linear probability model are for binary outcomes, not log transforms of continuous variables.",
  },
  {
    section: "Intermediate Statistics",
    type: "mc",
    q: "Which statement about Adjusted R-squared is FALSE?",
    options: [
      "It is possible to increase Adjusted R-squared by including a predictor with no foundation in the model",
      "It explicitly accounts for sample size n and number of predictors k",
      "It imposes a penalty for any additional predictor included",
      "Among models with the same response, higher Adjusted R-squared is preferred",
    ],
    answer: 0,
    why: "Statement A is the false one. Adjusted R-squared penalizes added predictors and will generally DECREASE if you add a useless variable - unlike plain R-squared, which can be inflated by junk predictors. B, C, D are all true properties of Adjusted R-squared.",
  },
  {
    section: "Intermediate Statistics",
    type: "mc",
    q: "The dummy variable trap means:",
    options: [
      "Dropping the base group",
      "Missing dummy variable",
      "Using 1/-1 coding",
      "Using all categories causes perfect collinearity",
    ],
    answer: 3,
    why: "The dummy variable trap is including a dummy for every category PLUS an intercept, which creates perfect multicollinearity (the dummies sum to 1, replicating the intercept). The fix is to drop one category as the base.",
  },
  {
    section: "Intermediate Statistics",
    type: "mc",
    q: "Heteroscedasticity means that:",
    options: [
      "All X variables cannot be assumed homogenous",
      "The variance of the error term is not constant",
      "The observed units have no relation",
      "The X and Y are not correlated",
    ],
    answer: 1,
    why: "Heteroscedasticity = non-constant error variance across observations (the spread of residuals changes with X). It does not bias coefficients but makes ordinary standard errors wrong, motivating robust standard errors.",
  },
  {
    section: "Intermediate Statistics",
    type: "mc",
    q: "Which measure is NOT suitable for out-of-sample forecasting?",
    options: ["AIC", "BIC", "R-squared", "All of the above"],
    answer: 2,
    why: "R-squared is an in-sample fit measure and only ever increases as you add predictors, so it does not reflect out-of-sample predictive ability. AIC and BIC penalize complexity and are designed to favor models that generalize.",
  },
  {
    section: "Intermediate Statistics",
    type: "mc",
    q: "The Wilcoxon signed-rank test involves:",
    options: [
      "Calculating the difference for each matched pair (drop zero-difference pairs, reduce n)",
      "Ranking absolute values of the nonzero differences from smallest (1) to largest (n)",
      "Attaching the original sign to each rank and summing the signed ranks as T",
      "All of the above",
    ],
    answer: 3,
    why: "The Wilcoxon signed-rank procedure does all three in sequence: take paired differences (drop zeros), rank the absolute differences, then re-apply signs and sum to get the test statistic T. It is the nonparametric counterpart to the paired t-test.",
  },
  {
    section: "Intermediate Statistics",
    type: "mc",
    q: "When comparing R-squared of two regression models, the models should have the same:",
    options: ["X variables", "Y variables", "error term", "beta coefficients"],
    answer: 1,
    why: "R-squared is the proportion of variance explained in the response Y, computed relative to the total variation in Y. Comparing R-squared is only meaningful when the dependent variable (and its scale/transformation) is the same; the predictors are allowed to differ.",
  },

  // ---------------- FOUNDATIONS ----------------
  {
    section: "Foundations",
    type: "mc",
    q: "Which is an example of a matched pairs design?",
    options: [
      "Compare profit from 10 days without a campaign vs. 10 days during it",
      "25 people drive a Honda for a week; a different 25 drive a Toyota; compare MPG",
      "Ten pairs of shoes (one current-material sole, one new-material sole) given to 10 people; compare after a month",
      "10 tour guides get Samsonite bags, 10 get American Tourister; rate after 6 months",
    ],
    answer: 2,
    why: "Matched pairs means two treatments applied within the same experimental unit so you can take a within-unit difference. The shoe study puts both materials on the SAME wearer (one on each foot), controlling for that person. The other options compare independent groups.",
  },
  {
    section: "Foundations",
    type: "tf",
    q: "If the probability of a Type I error is set at 0.05, then the probability of a Type II error will be 0.95.",
    answer: "False",
    why: "Alpha (Type I) and beta (Type II) are not complements - they do not sum to 1. Beta depends on the true effect size, sample size, and variance. (What sums to 1 is beta and power: power = 1 - beta.)",
  },
  {
    section: "Foundations",
    type: "mc",
    q: "What test substitutes for ANOVA if ANOVA's assumptions cannot be met?",
    options: ["t", "z", "Spearman Rank Correlation", "Kruskal-Wallis"],
    answer: 3,
    why: "Kruskal-Wallis is the nonparametric analogue of one-way ANOVA: it compares medians/distributions across 3+ groups using ranks, so it does not require normality or equal variances.",
  },
  {
    section: "Foundations",
    type: "mc",
    q: "Comparing two sample means, is the Tukey confidence interval wider, shorter, or the same as the standard two-population CI?",
    options: ["Same", "Wider", "Shorter"],
    answer: 1,
    why: "Tukey's HSD controls the family-wise error rate across all pairwise comparisons, so it uses a larger critical value (the studentized range). That makes each Tukey interval WIDER than an unadjusted two-sample interval - the price of guarding against multiple-comparison false positives.",
  },
  {
    section: "Foundations",
    type: "tf",
    q: "The chi-squared test of independence only detects linear association between variables in a contingency table.",
    answer: "False",
    why: "Chi-squared tests independence of categorical variables by comparing observed vs. expected cell counts. It detects ANY departure from independence, not just linear association (linearity is not even defined for unordered categories).",
  },
  {
    section: "Foundations",
    type: "tf",
    q: "The paired-sample procedure is appropriate when samples are naturally paired with a reasonably large positive correlation between pairs, making more efficient use of the data and yielding narrower confidence intervals.",
    answer: "True",
    why: "Pairing removes between-subject variation. When pairs are positively correlated, the variance of the difference is reduced, so the paired procedure is more powerful and produces narrower intervals than treating the samples as independent.",
  },
  {
    section: "Foundations",
    type: "mc",
    q: "12 major accidents per day occur on a 10-mile stretch, evenly distributed. To find P(fewer than 8 accidents per day), which distribution?",
    options: ["Binomial", "Poisson", "Hypergeometric", "Exponential"],
    answer: 1,
    why: "Counts of events occurring at a constant average rate over a fixed interval (here, accidents per day) follow a Poisson distribution. The exponential would model the time BETWEEN accidents, not the count.",
  },
  {
    section: "Foundations",
    type: "mc",
    q: "Officials claim at least 70% support a fee increase. A 95% CI for the proportion is [0.75, 0.85]. What conclusion?",
    options: [
      "70% is not in the interval, so another sample is needed",
      "70% is not in the interval, so assume it will not be supported",
      "The interval is entirely above 70%, so infer it will be supported",
      "Since this was not the population, no conclusion can be drawn",
    ],
    answer: 2,
    why: "The whole interval [0.75, 0.85] lies above 0.70, so at 95% confidence the true proportion exceeds 70%. That supports the claim - the fee increase has majority/required support.",
  },
  {
    section: "Foundations",
    type: "mc",
    q: "A technician reduces the probability of Type I error from 0.5% to 0.1%. Effect on Type II error?",
    options: [
      "Type II error remains the same",
      "Type II error also decreases",
      "Type II error will increase",
      "Cannot be determined",
    ],
    answer: 2,
    why: "Holding sample size and effect size fixed, alpha and beta trade off inversely. Making the rejection rule stricter (smaller alpha) makes it harder to reject the null even when false, so Type II error (beta) increases and power falls.",
  },
  {
    section: "Foundations",
    type: "mc",
    q: "A 95% CI rejects the null of a two-sided test at the 5% level if and only if:",
    options: [
      "The CI includes the hypothesized value of the parameter",
      "The CI does NOT include the hypothesized value of the parameter",
      "The null hypothesis is less than 0.025",
      "The null includes sampling error greater than 0.025",
    ],
    answer: 1,
    why: "Confidence interval and hypothesis test are duals: you reject H0 at the 5% level exactly when the 95% CI excludes the hypothesized value. If the value is inside the interval, it is a plausible parameter value and you fail to reject.",
  },

  // ---------------- DATA MANAGEMENT ----------------
  {
    section: "Data Management",
    type: "mc",
    q: "You must show a specialization hierarchy relating EMPLOYEES and its subtypes. What relationship type?",
    options: ["1:1", "m:n", "1:n", "1:m"],
    answer: 0,
    why: "A supertype/subtype (specialization) relationship is 1:1: each subtype row corresponds to exactly one supertype row and vice versa, linked by the shared primary key. An employee instance maps to at most one specialized instance of a given subtype.",
  },
  {
    section: "Data Management",
    type: "mc",
    q: "TABLE1 (sales reps, PK vcode); TABLE2 (mattresses sold, with vcode and mt_code). Which query returns all reps who have NOT closed a sale?",
    options: [
      "SELECT * FROM TABLE1 RIGHT JOIN TABLE2 ON ... WHERE mt_code IS NOT NULL",
      "SELECT * FROM TABLE1 JOIN TABLE2 ON ... WHERE mt_code IS NULL",
      "SELECT * FROM TABLE1 LEFT JOIN TABLE2 ON ... WHERE mt_code IS NULL",
      "SELECT * FROM TABLE1 RIGHT JOIN TABLE2 ON ... WHERE mt_code IS NULL",
    ],
    answer: 2,
    why: "To find reps with no sales you need a LEFT JOIN keeping ALL of TABLE1, then filter for rows where the right side (TABLE2) had no match - i.e., mt_code IS NULL. An inner join (B) would discard the very reps you are looking for; a right join (D) keeps all sales, not all reps.",
  },
  {
    section: "Data Management",
    type: "mc",
    q: "Query computes ROW_NUMBER/RANK/DENSE_RANK over team standings, then filters WHERE row_num <= 3. What happens?",
    options: [
      "Throws an error",
      "Returns all 5 teams",
      "Returns Eagles, Hawks, Tigers",
      "Returns Eagles, Hawks, Lions",
    ],
    answer: 0,
    why: "Window functions are evaluated AFTER the WHERE clause, so the alias row_num does not yet exist when WHERE runs - referencing it in WHERE throws an error. The correct pattern is to wrap the query in a CTE/subquery and filter on row_num in the outer query.",
  },
  {
    section: "Data Management",
    type: "mc",
    q: "College football: each division has many players and many teams. Given these incomplete rules, what relationships does division have?",
    options: [
      "division is 1:m with both team and players",
      "division is 1:1 with team but 1:m with players",
      "division is 1:m with team but 1:1 with players",
      "division is 1:1 with both team and players",
    ],
    answer: 0,
    why: "'Each division has many teams' and 'each division has many players' both describe one-to-many relationships from division's side. So division is in a 1:m relationship with team and a 1:m relationship with players.",
  },
];
// ---- derived metadata ----
const SECTIONS = [...new Set(QUESTIONS_RAW.map((q) => q.section))];

const TYPE_LABEL = {
  mc: "Multiple Choice",
  tf: "True / False",
  msa: "Select All",
  fr: "Free Response",
};

function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// arrays compared as sets
function sameSet(a, b) {
  if (a.length !== b.length) return false;
  const s = new Set(a);
  return b.every((x) => s.has(x));
}

const C = {
  bg: "#0e0f13",
  panel: "#16181f",
  panel2: "#1c1f28",
  line: "#2a2e3a",
  ink: "#e8eaf0",
  sub: "#9aa0b0",
  faint: "#6b7180",
  gold: "#c9a14a",
  goldSoft: "#e3c887",
  green: "#3fb27f",
  greenBg: "#13271f",
  red: "#e06464",
  redBg: "#2a1717",
  blue: "#5b8def",
};

export default function MSBAQuiz() {
  const [stage, setStage] = useState("setup"); // setup | quiz | summary
  const [picked, setPicked] = useState(() => new Set(SECTIONS));
  const [includeFR, setIncludeFR] = useState(true);
  const [randomize, setRandomize] = useState(true);

  const [deck, setDeck] = useState([]);
  const [idx, setIdx] = useState(0);

  // per-question runtime state keyed by position in deck
  const [selected, setSelected] = useState(null); // number | number[] | "True"/"False"
  const [locked, setLocked] = useState(false);
  const [revealedFR, setRevealedFR] = useState(false);
  const [results, setResults] = useState([]); // {section, type, correct|null, self}

  function toggleSection(s) {
    setPicked((prev) => {
      const next = new Set(prev);
      next.has(s) ? next.delete(s) : next.add(s);
      return next;
    });
  }

  function buildDeck() {
    let pool = QUESTIONS_RAW.filter((q) => picked.has(q.section));
    if (!includeFR) pool = pool.filter((q) => q.type !== "fr");
    const ordered = randomize
      ? shuffle(pool)
      : pool.slice().sort(
          (a, b) =>
            SECTIONS.indexOf(a.section) - SECTIONS.indexOf(b.section)
        );
    return ordered;
  }

  function start() {
    const d = buildDeck();
    if (d.length === 0) return;
    setDeck(d);
    setIdx(0);
    setResults([]);
    resetQ();
    setStage("quiz");
  }

  function resetQ() {
    setSelected(null);
    setLocked(false);
    setRevealedFR(false);
  }

  const cur = deck[idx];

  function chooseSingle(val) {
    if (locked) return;
    setSelected(val);
  }
  function toggleMulti(i) {
    if (locked) return;
    setSelected((prev) => {
      const arr = Array.isArray(prev) ? [...prev] : [];
      const at = arr.indexOf(i);
      at === -1 ? arr.push(i) : arr.splice(at, 1);
      return arr;
    });
  }

  function submit() {
    if (cur.type === "fr") return;
    let correct = false;
    if (cur.type === "mc") correct = selected === cur.answer;
    else if (cur.type === "tf") correct = selected === cur.answer;
    else if (cur.type === "msa")
      correct = Array.isArray(selected) && sameSet(selected, cur.answer);
    setLocked(true);
    setResults((r) => [
      ...r,
      { section: cur.section, type: cur.type, correct },
    ]);
  }

  function gradeFR(self) {
    setResults((r) => [
      ...r,
      { section: cur.section, type: "fr", correct: null, self },
    ]);
    next(true);
  }

  function next(skipPush) {
    if (idx + 1 >= deck.length) {
      setStage("summary");
      return;
    }
    setIdx((i) => i + 1);
    resetQ();
  }

  // ============================== SETUP ==============================
  if (stage === "setup") {
    const counts = {};
    SECTIONS.forEach((s) => {
      counts[s] = QUESTIONS_RAW.filter(
        (q) => q.section === s && (includeFR || q.type !== "fr")
      ).length;
    });
    const total = SECTIONS.filter((s) => picked.has(s)).reduce(
      (n, s) => n + counts[s],
      0
    );

    return (
      <Shell>
        <div style={{ marginBottom: 28 }}>
          <div style={kicker}>UC Davis · Master of Science in Business Analytics</div>
          <h1 style={h1}>Comprehensive Exam Practice Set</h1>
          <p style={{ color: C.sub, fontSize: 15, lineHeight: 1.6, maxWidth: 620, margin: "10px 0 0" }}>
            60 questions across eight domains, drawn from the 2026 practice set.
            Every item gives immediate feedback with a written explanation, not
            just the keyed letter. Pick your sections and begin.
          </p>
        </div>

        <div style={card}>
          <div style={cardLabel}>Sections</div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
            {SECTIONS.map((s) => {
              const on = picked.has(s);
              return (
                <button key={s} onClick={() => toggleSection(s)} style={secBtn(on)}>
                  <span style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    <span style={checkbox(on)}>{on ? "✓" : ""}</span>
                    <span>{s}</span>
                  </span>
                  <span style={{ color: on ? C.goldSoft : C.faint, fontVariantNumeric: "tabular-nums", fontSize: 13 }}>
                    {counts[s]}
                  </span>
                </button>
              );
            })}
          </div>
          <div style={{ display: "flex", gap: 8, marginTop: 12 }}>
            <button style={miniBtn} onClick={() => setPicked(new Set(SECTIONS))}>Select all</button>
            <button style={miniBtn} onClick={() => setPicked(new Set())}>Clear</button>
          </div>
        </div>

        <div style={{ ...card, marginTop: 14 }}>
          <div style={cardLabel}>Options</div>
          <Toggle on={randomize} setOn={setRandomize} title="Randomize question order"
            sub="Shuffle every attempt — better for retention than memorizing positions." />
          <div style={{ height: 1, background: C.line, margin: "12px 0" }} />
          <Toggle on={includeFR} setOn={setIncludeFR} title="Include free-response questions"
            sub="Four open-ended items. Self-graded against a model answer you reveal." />
        </div>

        <button
          onClick={start}
          disabled={total === 0}
          style={{ ...primaryBtn, marginTop: 18, opacity: total === 0 ? 0.4 : 1, cursor: total === 0 ? "not-allowed" : "pointer" }}
        >
          Begin practice · {total} question{total === 1 ? "" : "s"}
        </button>
      </Shell>
    );
  }

  // ============================== SUMMARY ==============================
  if (stage === "summary") {
    const graded = results.filter((r) => r.correct !== null);
    const right = graded.filter((r) => r.correct).length;
    const frResults = results.filter((r) => r.correct === null);
    const frGot = frResults.filter((r) => r.self === "got").length;
    const pct = graded.length ? Math.round((right / graded.length) * 100) : 0;

    const perSec = {};
    results.forEach((r) => {
      perSec[r.section] = perSec[r.section] || { right: 0, total: 0, fr: 0 };
      if (r.correct === null) perSec[r.section].fr += 1;
      else {
        perSec[r.section].total += 1;
        if (r.correct) perSec[r.section].right += 1;
      }
    });

    const verdict =
      pct >= 85 ? "Exam-ready in these domains." :
      pct >= 70 ? "Solid. Tighten the weak sections below." :
      pct >= 50 ? "Foundations are there; drill the misses." :
      "Worth a full re-read before re-attempting.";

    return (
      <Shell>
        <div style={kicker}>Results</div>
        <h1 style={h1}>Session Summary</h1>
        <div style={{ display: "flex", gap: 14, margin: "20px 0 8px", flexWrap: "wrap" }}>
          <StatBox big={`${pct}%`} label={`${right} / ${graded.length} auto-graded correct`} />
          {frResults.length > 0 && (
            <StatBox big={`${frGot}/${frResults.length}`} label="free-response self-marked correct" />
          )}
        </div>
        <p style={{ color: C.goldSoft, fontSize: 15, margin: "4px 0 22px" }}>{verdict}</p>

        <div style={card}>
          <div style={cardLabel}>By section</div>
          {Object.entries(perSec).map(([s, v]) => {
            const p = v.total ? Math.round((v.right / v.total) * 100) : null;
            return (
              <div key={s} style={{ marginBottom: 14 }}>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13, marginBottom: 5 }}>
                  <span style={{ color: C.ink }}>{s}</span>
                  <span style={{ color: C.sub, fontVariantNumeric: "tabular-nums" }}>
                    {p === null ? `${v.fr} FR` : `${v.right}/${v.total}${v.fr ? ` · ${v.fr} FR` : ""}`}
                  </span>
                </div>
                <div style={{ height: 6, background: C.panel2, borderRadius: 6, overflow: "hidden" }}>
                  <div style={{ width: `${p === null ? 0 : p}%`, height: "100%", background: p === null ? C.faint : p >= 70 ? C.green : p >= 50 ? C.gold : C.red, transition: "width .5s ease" }} />
                </div>
              </div>
            );
          })}
        </div>

        <div style={{ display: "flex", gap: 10, marginTop: 18 }}>
          <button style={primaryBtn} onClick={() => setStage("setup")}>New session</button>
          <button style={ghostBtn} onClick={start}>Retry same set</button>
        </div>
      </Shell>
    );
  }

  // ============================== QUIZ ==============================
  const answered = results.length;
  const progress = Math.round((idx / deck.length) * 100);

  return (
    <Shell>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 6 }}>
        <span style={{ ...secTag, background: C.panel2 }}>{cur.section}</span>
        <span style={{ color: C.faint, fontSize: 12.5, fontVariantNumeric: "tabular-nums" }}>
          {idx + 1} / {deck.length} · {TYPE_LABEL[cur.type]}
        </span>
      </div>
      <div style={{ height: 4, background: C.panel2, borderRadius: 4, overflow: "hidden", marginBottom: 22 }}>
        <div style={{ width: `${progress}%`, height: "100%", background: C.gold, transition: "width .35s ease" }} />
      </div>

      <h2 style={{ fontSize: 19, lineHeight: 1.45, color: C.ink, fontWeight: 600, margin: "0 0 20px", fontFamily: "Georgia, serif" }}>
        {cur.q}
      </h2>

      {/* ---- TRUE / FALSE ---- */}
      {cur.type === "tf" && (
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {["True", "False"].map((opt) => (
            <OptionRow
              key={opt}
              label={opt}
              state={optState(locked, selected === opt, cur.answer === opt, "tf")}
              onClick={() => chooseSingle(opt)}
              locked={locked}
            />
          ))}
        </div>
      )}

      {/* ---- MULTIPLE CHOICE ---- */}
      {cur.type === "mc" && (
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {cur.options.map((opt, i) => (
            <OptionRow
              key={i}
              tag={String.fromCharCode(65 + i)}
              label={opt}
              state={optState(locked, selected === i, cur.answer === i, "mc")}
              onClick={() => chooseSingle(i)}
              locked={locked}
            />
          ))}
        </div>
      )}

      {/* ---- SELECT ALL ---- */}
      {cur.type === "msa" && (
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          <div style={{ color: C.faint, fontSize: 12.5, marginBottom: 2 }}>Select all that apply.</div>
          {cur.options.map((opt, i) => {
            const chosen = Array.isArray(selected) && selected.includes(i);
            const isAns = cur.answer.includes(i);
            return (
              <OptionRow
                key={i}
                tag={String.fromCharCode(65 + i)}
                label={opt}
                multi
                state={optState(locked, chosen, isAns, "msa")}
                onClick={() => toggleMulti(i)}
                locked={locked}
              />
            );
          })}
        </div>
      )}

      {/* ---- FREE RESPONSE ---- */}
      {cur.type === "fr" && (
        <div>
          <textarea
            placeholder="Write your answer here, then reveal the model answer to self-grade…"
            style={textarea}
          />
          {!revealedFR ? (
            <button style={{ ...primaryBtn, marginTop: 14 }} onClick={() => setRevealedFR(true)}>
              Reveal model answer
            </button>
          ) : (
            <div style={{ marginTop: 16 }}>
              <div style={{ ...explainBox, borderColor: C.line }}>
                <div style={{ color: C.goldSoft, fontSize: 12, letterSpacing: ".08em", textTransform: "uppercase", marginBottom: 8 }}>
                  Model answer
                </div>
                <div style={{ color: C.ink, fontSize: 14.5, lineHeight: 1.65, whiteSpace: "pre-line" }}>
                  {cur.modelAnswer}
                </div>
              </div>
              <div style={{ color: C.sub, fontSize: 13, margin: "16px 0 8px" }}>How did you do?</div>
              <div style={{ display: "flex", gap: 10 }}>
                <button style={{ ...optionBtnBase, flex: 1, borderColor: C.green, color: C.green }} onClick={() => gradeFR("got")}>I got it</button>
                <button style={{ ...optionBtnBase, flex: 1, borderColor: C.gold, color: C.goldSoft }} onClick={() => gradeFR("partial")}>Partial</button>
                <button style={{ ...optionBtnBase, flex: 1, borderColor: C.red, color: C.red }} onClick={() => gradeFR("missed")}>Missed it</button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ---- EXPLANATION (auto-graded) ---- */}
      {locked && cur.type !== "fr" && (
        <div style={{ ...explainBox, marginTop: 18, borderColor: lastCorrect(results) ? C.green : C.red, background: lastCorrect(results) ? C.greenBg : C.redBg }}>
          <div style={{ color: lastCorrect(results) ? C.green : C.red, fontSize: 12, letterSpacing: ".08em", textTransform: "uppercase", marginBottom: 8, fontWeight: 700 }}>
            {lastCorrect(results) ? "Correct" : "Not quite"}
          </div>
          <div style={{ color: C.ink, fontSize: 14.5, lineHeight: 1.65 }}>{cur.why}</div>
        </div>
      )}

      {/* ---- ACTION BAR ---- */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 22 }}>
        <button style={ghostBtn} onClick={() => setStage("summary")}>End &amp; score</button>
        {cur.type !== "fr" && !locked && (
          <button
            style={{ ...primaryBtn, opacity: selected === null || (Array.isArray(selected) && selected.length === 0) ? 0.4 : 1, cursor: selected === null ? "not-allowed" : "pointer" }}
            disabled={selected === null || (Array.isArray(selected) && selected.length === 0)}
            onClick={submit}
          >
            Check answer
          </button>
        )}
        {cur.type !== "fr" && locked && (
          <button style={primaryBtn} onClick={() => next()}>
            {idx + 1 >= deck.length ? "Finish" : "Next question"}
          </button>
        )}
      </div>
    </Shell>
  );
}

// ============================== HELPERS ==============================
function lastCorrect(results) {
  if (!results.length) return false;
  return results[results.length - 1].correct === true;
}

function optState(locked, chosen, isAnswer, type) {
  if (!locked) return chosen ? "selected" : "idle";
  if (isAnswer) return "right";
  if (chosen && !isAnswer) return "wrong";
  return "muted";
}

function Shell({ children }) {
  return (
    <div style={{ minHeight: "100%", background: C.bg, padding: "32px 18px", fontFamily: "'Helvetica Neue', Arial, sans-serif", color: C.ink }}>
      <div style={{ maxWidth: 680, margin: "0 auto" }}>{children}</div>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,500;9..144,600&display=swap');
        * { box-sizing: border-box; }
        textarea::placeholder { color: ${C.faint}; }
        button { font-family: inherit; }
      `}</style>
    </div>
  );
}

function Toggle({ on, setOn, title, sub }) {
  return (
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 14 }}>
      <div>
        <div style={{ color: C.ink, fontSize: 14.5, fontWeight: 600 }}>{title}</div>
        <div style={{ color: C.faint, fontSize: 12.5, marginTop: 3, lineHeight: 1.5, maxWidth: 460 }}>{sub}</div>
      </div>
      <button onClick={() => setOn(!on)} style={{ width: 46, height: 26, borderRadius: 20, border: "none", background: on ? C.gold : C.panel2, position: "relative", cursor: "pointer", flexShrink: 0, transition: "background .2s" }}>
        <span style={{ position: "absolute", top: 3, left: on ? 23 : 3, width: 20, height: 20, borderRadius: "50%", background: on ? "#1a1305" : C.sub, transition: "left .2s" }} />
      </button>
    </div>
  );
}

function StatBox({ big, label }) {
  return (
    <div style={{ ...card, flex: 1, minWidth: 200, padding: "18px 20px" }}>
      <div style={{ fontSize: 38, fontWeight: 600, color: C.goldSoft, fontFamily: "Fraunces, Georgia, serif", lineHeight: 1 }}>{big}</div>
      <div style={{ color: C.sub, fontSize: 12.5, marginTop: 8 }}>{label}</div>
    </div>
  );
}

function OptionRow({ tag, label, state, onClick, locked, multi }) {
  const map = {
    idle: { border: C.line, bg: C.panel, ink: C.ink, tagBg: C.panel2, tagInk: C.sub },
    selected: { border: C.blue, bg: "#141b2e", ink: C.ink, tagBg: C.blue, tagInk: "#fff" },
    right: { border: C.green, bg: C.greenBg, ink: "#dff3e8", tagBg: C.green, tagInk: "#06281a" },
    wrong: { border: C.red, bg: C.redBg, ink: "#f6dede", tagBg: C.red, tagInk: "#2a0d0d" },
    muted: { border: C.line, bg: C.panel, ink: C.faint, tagBg: C.panel2, tagInk: C.faint },
  };
  const s = map[state];
  return (
    <button onClick={onClick} disabled={locked}
      style={{ display: "flex", alignItems: "center", gap: 13, textAlign: "left", padding: "13px 15px", borderRadius: 12, border: `1.5px solid ${s.border}`, background: s.bg, color: s.ink, cursor: locked ? "default" : "pointer", transition: "all .15s", fontSize: 14.5, lineHeight: 1.45 }}>
      {tag && (
        <span style={{ flexShrink: 0, width: 26, height: 26, borderRadius: multi ? 7 : "50%", background: s.tagBg, color: s.tagInk, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 12.5, fontWeight: 700 }}>
          {tag}
        </span>
      )}
      <span>{label}</span>
    </button>
  );
}

// ============================== STYLES ==============================
const kicker = { color: C.gold, fontSize: 11.5, letterSpacing: ".14em", textTransform: "uppercase", fontWeight: 700 };
const h1 = { fontFamily: "Fraunces, Georgia, serif", fontSize: 34, fontWeight: 600, color: C.ink, margin: "8px 0 0", lineHeight: 1.1 };
const card = { background: C.panel, border: `1px solid ${C.line}`, borderRadius: 16, padding: 18 };
const cardLabel = { color: C.faint, fontSize: 11, letterSpacing: ".1em", textTransform: "uppercase", fontWeight: 700, marginBottom: 14 };
const secTag = { fontSize: 12, color: C.goldSoft, padding: "4px 10px", borderRadius: 8, fontWeight: 600 };
const primaryBtn = { background: C.gold, color: "#15100a", border: "none", borderRadius: 12, padding: "13px 22px", fontSize: 14.5, fontWeight: 700, cursor: "pointer", letterSpacing: ".01em" };
const ghostBtn = { background: "transparent", color: C.sub, border: `1px solid ${C.line}`, borderRadius: 12, padding: "13px 18px", fontSize: 13.5, fontWeight: 600, cursor: "pointer" };
const miniBtn = { background: C.panel2, color: C.sub, border: `1px solid ${C.line}`, borderRadius: 9, padding: "7px 13px", fontSize: 12.5, fontWeight: 600, cursor: "pointer" };
const optionBtnBase = { background: C.panel, borderWidth: 1.5, borderStyle: "solid", borderRadius: 12, padding: "12px 14px", fontSize: 14, fontWeight: 600, cursor: "pointer" };
const explainBox = { border: `1px solid ${C.line}`, borderRadius: 14, padding: "16px 18px", background: C.panel };
const textarea = { width: "100%", minHeight: 120, background: C.panel, border: `1.5px solid ${C.line}`, borderRadius: 12, padding: 14, color: C.ink, fontSize: 14.5, lineHeight: 1.6, resize: "vertical", fontFamily: "inherit", outline: "none" };

function secBtn(on) {
  return { display: "flex", alignItems: "center", justifyContent: "space-between", padding: "12px 14px", borderRadius: 11, border: `1.5px solid ${on ? C.gold : C.line}`, background: on ? "#211c10" : C.panel2, color: on ? C.goldSoft : C.sub, cursor: "pointer", fontSize: 13.5, fontWeight: 600, textAlign: "left", transition: "all .15s" };
}
function checkbox(on) {
  return { width: 18, height: 18, borderRadius: 5, border: `1.5px solid ${on ? C.gold : C.faint}`, background: on ? C.gold : "transparent", color: "#15100a", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 11, fontWeight: 800, flexShrink: 0 };
}