# Precalculus 2e, Section 7.4: Sum-to-Product and Product-to-Sum Formulas

Chapter 7: Trigonometric Identities and Equations

In this section, you will:
- Express products as sums.
- Express sums as products.

[Figure: The UCLA marching band (credit: Eric Chan, Flickr). Photo of the UCLA marching band.]

A band marches down the field creating an amazing sound that bolsters the crowd. That sound travels as a wave that can be interpreted using trigonometric functions. For example, the figure represents a sound wave for the musical note A. In this section, we will investigate trigonometric identities that are the foundation of everyday phenomena such as sound waves.

[Figure: Graph of a sound wave for the musical note A - it is a periodic function much like sin and cos - from 0 to .01]

## Expressing Products as Sums

We have already learned a number of formulas useful for expanding or simplifying trigonometric expressions, but sometimes we may need to express the product of cosine and sine as a sum. We can use the product-to-sum formulas, which express products of trigonometric functions as sums. Let’s investigate the cosine identity first and then the sine identity.

### Expressing Products as Sums for Cosine

We can derive the product-to-sum formula from the sum and difference identities for cosine. If we add the two equations, we get:

    cos α cos β + sin α sin β = cos(α − β); + cos α cos β − sin α sin β = cos(α + β)________________________________; 2 cos α cos β = cos(α − β) + cos(α + β)

Then, we divide by 2 to isolate the product of cosines:

    cos α cos β = 1/2[cos(α − β) + cos(α + β)]

**How To:**

Given a product of cosines, express as a sum.

1. Write the formula for the product of cosines.
2. Substitute the given angles into the formula.
3. Simplify.

**Example 1.**

*Problem:*

Write the following product of cosines as a sum: 2 cos(7x/2) cos 3x/2.

*Solution:*

We begin by writing the formula for the product of cosines:

    cos α cos β = 1/2[cos(α − β) + cos(α + β)]

We can then substitute the given angles into the formula and simplify.

    2 cos(7x/2)cos(3x/2) = (2)(1/2)[cos(7x/2 − 3x/2) + cos(7x/2 + 3x/2)]; = [cos(4x/2) + cos(10x/2)]; = cos 2x + cos 5x

**Try It:**

*Problem:*

Use the product-to-sum formula to write the product as a sum or difference: cos(2θ)cos(4θ).

*Solution:*

1/2(cos6θ + cos2θ)

### Expressing the Product of Sine and Cosine as a Sum

Next, we will derive the product-to-sum formula for sine and cosine from the sum and difference formulas for sine. If we add the sum and difference identities, we get:

    sin(α + β) = sin α cos β + cos α sin β; + sin(α − β) = sin α cos β − cos α sin β_________________________________________; sin(α + β) + sin(α − β) = 2 sin α cos β

Then, we divide by 2 to isolate the product of cosine and sine:

    sin α cos β = 1/2[sin(α + β) + sin(α − β)]

**Example 2.**

*Problem:*

Express the following product as a sum containing only sine or cosine and no products: sin(4θ)cos(2θ).

*Solution:*

Write the formula for the product of sine and cosine. Then substitute the given values into the formula and simplify.

    sin α cos β = 1/2[sin(α + β) + sin(α − β)]; sin(4θ)cos(2θ) = 1/2[sin(4θ + 2θ) + sin(4θ − 2θ)]; = 1/2[sin(6θ) + sin(2θ)]

**Try It:**

*Problem:*

Use the product-to-sum formula to write the product as a sum: sin(x + y)cos(x − y).

*Solution:*

1/2(sin2x + sin2y)

### Expressing Products of Sines in Terms of Cosine

Expressing the product of sines in terms of cosine is also derived from the sum and difference identities for cosine. In this case, we will first subtract the two cosine formulas:

    cos(α − β) = cos α cos β + sin α sin β; − cos(α + β) = − (cos α cos β − sin α sin β)____________________________________________________; cos(α − β) − cos(α + β) = 2 sin α sin β

Then, we divide by 2 to isolate the product of sines:

    sin α sin β = 1/2[cos(α − β) − cos(α + β)]

Similarly we could express the product of cosines in terms of sine or derive other product-to-sum formulas.

**The Product-to-Sum Formulas:**

The product-to-sum formulas are as follows:

    cos α cos β = 1/2[cos(α − β) + cos(α + β)]

    sin α cos β = 1/2[sin(α + β) + sin(α − β)]

    sin α sin β = 1/2[cos(α − β) − cos(α + β)]

    cos α sin β = 1/2[sin(α + β) − sin(α − β)]

**Example 3.**

*Problem:*

Write cos(3θ) cos(5θ) as a sum or difference.

*Solution:*

We have the product of cosines, so we begin by writing the related formula. Then we substitute the given angles and simplify.

    cos α cos β = 1/2[cos(α − β) + cos(α + β)]; cos(3θ)cos(5θ) = 1/2[cos(3θ − 5θ) + cos(3θ + 5θ)]; = 1/2[cos(2θ) + cos(8θ)] Use even-odd identity .

**Try It:**

*Problem:*

Use the product-to-sum formula to evaluate cos 11π/12 cos π/12.

*Solution:*

(− 2 − sqrt(3))/4

## Expressing Sums as Products

Some problems require the reverse of the process we just used. The sum-to-product formulas allow us to express sums of sine or cosine as products. These formulas can be derived from the product-to-sum identities. For example, with a few substitutions, we can derive the sum-to-product identity for sine. Let (u + v)/2 = α and (u − v)/2 = β.

Then,

    α + β = (u + v)/2 + (u − v)/2; = 2u/2; = u; α − β = (u + v)/2 − (u − v)/2; = 2v/2; = v

Thus, replacing α and β in the product-to-sum formula with the substitute expressions, we have

    sin α cos β = 1/2[sin(α + β) + sin(α − β)]; sin((u + v)/2)cos((u − v)/2) = 1/2[sin u + sin v] Substitute for (α + β) and (α − β); 2 sin((u + v)/2)cos((u − v)/2) = sin u + sin v

The other sum-to-product identities are derived similarly.

**Sum-to-Product Formulas:**

The sum-to-product formulas are as follows:

    sin α + sin β = 2sin((α + β)/2)cos((α − β)/2)

    sin α − sin β = 2sin((α − β)/2)cos((α + β)/2)

    cos α − cos β = − 2sin((α + β)/2)sin((α − β)/2)

    cos α + cos β = 2cos((α + β)/2)cos((α − β)/2)

**Example 4.**

*Problem:*

Write the following difference of sines expression as a product: sin(4θ) − sin(2θ).

*Solution:*

We begin by writing the formula for the difference of sines.

    sin α − sin β = 2sin((α − β)/2)cos((α + β)/2)

Substitute the values into the formula, and simplify.

    sin(4θ) − sin(2θ) = 2sin((4θ − 2θ)/2) cos((4θ + 2θ)/2); = 2sin(2θ/2) cos(6θ/2); = 2 sin θ cos(3θ)

**Try It:**

*Problem:*

Use the sum-to-product formula to write the sum as a product: sin(3θ) + sin(θ).

*Solution:*

2sin(2θ)cos(θ)

**Example 5.**

*Problem:*

Evaluate cos(15^∘) − cos(75^∘).

*Solution:*

We begin by writing the formula for the difference of cosines.

    cos α − cos β = − 2 sin((α + β)/2) sin((α − β)/2)

Then we substitute the given angles and simplify.

    cos(15^∘) − cos(75^∘) = − 2sin((15^∘ + 75^∘)/2) sin((15^∘ − 75^∘)/2); = − 2sin(45^∘) sin(− 30^∘); = − 2(sqrt(2)/2)(− 1/2); = sqrt(2)/2

**Example 6.**

*Problem:*

Prove the identity:

    (cos(4t) − cos(2t))/(sin(4t) + sin(2t)) = − tan t

*Solution:*

We will start with the left side, the more complicated side of the equation, and rewrite the expression until it matches the right side.

    (cos(4t) − cos(2t))/(sin(4t) + sin(2t)) = (− 2 sin((4t + 2t)/2) sin((4t − 2t)/2))/(2 sin((4t + 2t)/2) cos((4t − 2t)/2)); = (− 2 sin(3t)sin t)/(2 sin(3t)cos t); = (− 2sin(3t)sin t)/(2sin(3t)cos t); = − (sin t)/(cos t); = − tan t

Recall that verifying trigonometric identities has its own set of rules. The procedures for solving an equation are not the same as the procedures for verifying an identity. When we prove an identity, we pick one side to work on and make substitutions until that side is transformed into the other side.

**Example 7.**

*Problem:*

Verify the identity csc^2θ − 2 = (cos(2θ))/(sin^2θ).

*Solution:*

For verifying this equation, we are bringing together several of the identities. We will use the double-angle formula and the reciprocal identities. We will work with the right side of the equation and rewrite it until it matches the left side.

    (cos(2θ))/(sin^2θ) = (1 − 2 sin^2θ)/(sin^2θ); = 1/(sin^2θ) − (2 sin^2θ)/(sin^2θ); = csc^2θ − 2

**Try It:**

*Problem:*

Verify the identity tan θ cot θ − cos^2θ = sin^2θ.

*Solution:*

tan θ cot θ − cos^2θ = ((sin θ)/(cos θ))((cos θ)/(sin θ)) − cos^2θ; = 1 − cos^2θ; = sin^2θ

## Key Equations

Product-to-sum Formulas | cos α cos β = 1/2[cos(α − β) + cos(α + β)]; sin α cos β = 1/2[sin(α + β) + sin(α − β)]; sin α sin β = 1/2[cos(α − β) − cos(α + β)]; cos α sin β = 1/2[sin(α + β) − sin(α − β)]
Sum-to-product Formulas | sin α + sin β = 2 sin((α + β)/2)cos((α − β)/2); sin α − sin β = 2 sin((α − β)/2)cos((α + β)/2); cos α − cos β = − 2 sin((α + β)/2)sin((α − β)/2); cos α + cos β = 2 cos((α + β)/2)cos((α − β)/2)

## Key Concepts

- From the sum and difference identities, we can derive the product-to-sum formulas and the sum-to-product formulas for sine and cosine.
- We can use the product-to-sum formulas to rewrite products of sines, products of cosines, and products of sine and cosine as sums or differences of sines and cosines. See , , and .
- We can also derive the sum-to-product identities from the product-to-sum identities using substitution.
- We can use the sum-to-product formulas to rewrite sum or difference of sines, cosines, or products sine and cosine as products of sines and cosines. See .
- Trigonometric expressions are often simpler to evaluate using the formulas. See .
- The identities can be verified using other formulas or by converting the expressions to sines and cosines. To verify an identity, we choose the more complicated side of the equals sign and rewrite it until it is transformed into the other side. See and .
