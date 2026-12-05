# Precalculus 2e, Section 7.3: Double-Angle, Half-Angle, and Reduction Formulas

Chapter 7: Trigonometric Identities and Equations

In this section, you will:
- Use double-angle formulas to find exact values.
- Use double-angle formulas to verify identities.
- Use reduction formulas to simplify an expression.
- Use half-angle formulas to find exact values.

[Figure: Bicycle ramps for advanced riders have a steeper incline than those designed for novices. Picture of two bicycle ramps, one with a steep slope and one with a gentle slope.]

Bicycle ramps made for competition (see the figure) must vary in height depending on the skill level of the competitors. For advanced competitors, the angle formed by the ramp and the ground should be θ such that tan θ = 5/3. The angle is divided in half for novices. What is the steepness of the ramp for novices? In this section, we will investigate three additional categories of identities that we can use to answer questions such as this one.

## Using Double-Angle Formulas to Find Exact Values

In the previous section, we used addition and subtraction formulas for trigonometric functions. Now, we take another look at those same formulas. The double-angle formulas are a special case of the sum formulas, where α = β. Deriving the double-angle formula for sine begins with the sum formula,

    sin(α + β) = sin α cos β + cos α sin β

If we let α = β = θ, then we have

    sin(θ + θ) = sin θ cos θ + cos θ sin θ; sin(2θ) = 2sin θ cos θ

Deriving the double-angle for cosine gives us three options. First, starting from the sum formula, cos(α + β) = cos α cos β − sin α sin β, and letting α = β = θ, we have

    cos(θ + θ) = cos θ cos θ − sin θsin θ; cos(2θ) = cos^2θ − sin^2θ

Using the Pythagorean properties, we can expand this double-angle formula for cosine and get two more interpretations. The first one is:

    cos(2θ) = cos^2θ − sin^2θ; = (1 − sin^2θ) − sin^2θ; = 1 − 2sin^2θ

The second interpretation is:

    cos(2θ) = cos^2θ − sin^2θ; = cos^2θ − (1 − cos^2θ); = 2 cos^2θ − 1

Similarly, to derive the double-angle formula for tangent, replacing α = β = θ in the sum formula gives

    tan(α + β) = (tan α + tan β)/(1 − tan α tan β); tan(θ + θ) = (tan θ + tan θ)/(1 − tan θ tan θ); tan(2θ) = (2tan θ)/(1 − tan^2θ)

**Double-Angle Formulas:**

The double-angle formulas are summarized as follows:

    sin(2θ) = 2 sin θ cos θ

    cos(2θ) = cos^2θ − sin^2θ; = 1 − 2 sin^2θ; = 2 cos^2θ − 1

    tan(2θ) = (2 tan θ)/(1 − tan^2θ)

**How To:**

Given the tangent of an angle and the quadrant in which it is located, use the double-angle formulas to find the exact value.

1. Draw a triangle to reflect the given information.
2. Determine the correct double-angle formula.
3. Substitute values into the formula based on the triangle.
4. Simplify.

**Example 1.**

*Problem:*

Given that tan θ = − 3/4 and θ is in quadrant II, find the following:

1. ⓐ sin(2θ)
2. ⓑ cos(2θ)
3. ⓒ tan(2θ)

*Solution:*

If we draw a triangle to reflect the information given, we can find the values needed to solve the problems on the image. We are given tan θ = − 3/4, such that θ is in quadrant II. The tangent of an angle is equal to the opposite side over the adjacent side, and because θ is in the second quadrant, the adjacent side is on the x-axis and is negative. Use the Pythagorean Theorem to find the length of the hypotenuse:

    (−4)^2 + (3)^2 = c^2; 16 + 9 = c^2; 25 = c^2; c = 5

Now we can draw a triangle similar to the one shown in the figure.

[Figure: Diagram of a triangle in the x,y-plane. The vertices are at the origin, (-4,0), and (-4,3). The angle at the origin is theta. The angle formed by the side (-4,3) to (-4,0) forms a right angle with the x axis. The hypotenuse across from the right angle is length 5.]

1. ⓐLet’s begin by writing the double-angle formula for sine.
 sin(2θ) = 2 sin θ cos θ
We see that we to need to find sin θ and cos θ. Based on the figure, we see that the hypotenuse equals 5, so sin θ = 3/5, and cos θ = − 4/5. Substitute these values into the equation, and simplify.Thus,
 sin(2θ) = 2(3/5)(− 4/5); = − 24/25
2. ⓑ Write the double-angle formula for cosine.
 cos(2θ) = cos^2θ − sin^2θ
 
 Again, substitute the values of the sine and cosine into the equation, and simplify.
 cos(2θ) = (− 4/5)^2 − (3/5)^2; = 16/25 − 9/25; = 7/25
3. ⓒ Write the double-angle formula for tangent.
 tan(2θ) = (2 tan θ)/(1 − tan^2θ)

In this formula, we need the tangent, which we were given as tan θ = − 3/4. Substitute this value into the equation, and simplify.

 tan(2θ) = (2(− 3/4))/(1 − (− 3/4)^2); = (− 3/2)/(1 − 9/16); = − 3/2(16/7); = − 24/7

**Try It:**

*Problem:*

Given sin α = 5/8, with θ in quadrant I, find cos(2α).

*Solution:*

cos(2α) = 7/32

**Example 2.**

*Problem:*

Use the double-angle formula for cosine to write cos(6x) in terms of cos(3x).

*Solution:*

    cos(6x) = cos(2(3x)); = cos^2(3x) − sin ^2(3x); = 2cos^2(3x) − 1

This example illustrates that we can use the double-angle formula without having exact values. It emphasizes that the pattern is what we need to remember and that identities are true for all values in the domain of the trigonometric function.

## Using Double-Angle Formulas to Verify Identities

Establishing identities using the double-angle formulas is performed using the same steps we used to derive the sum and difference formulas. Choose the more complicated side of the equation and rewrite it until it matches the other side.

**Example 3.**

*Problem:*

Establish the following identity using double-angle formulas:

    1 + sin(2θ) = (sin θ + cos θ)^2

*Solution:*

We will work on the right side of the equal sign and rewrite the expression until it matches the left side.

    (sin θ + cos θ)^2 = sin^2θ + 2 sin θ cos θ + cos^2θ; = (sin^2θ + cos^2θ) + 2 sin θ cos θ; = 1 + 2 sin θ cos θ; = 1 + sin(2θ)

This process is not complicated, as long as we recall the perfect square formula from algebra:

    (a ± b)^2 = a^2 ± 2ab + b^2

where a = sin θ and b = cos θ. Part of being successful in mathematics is the ability to recognize patterns. While the terms or symbols may change, the algebra remains consistent.

**Try It:**

*Problem:*

Establish the identity: cos^4θ − sin^4θ = cos(2θ).

*Solution:*

cos^4θ − sin^4θ = (cos^2θ + sin^2θ)(cos^2θ − sin^2θ) = cos(2θ)

**Example 4.**

*Problem:*

Verify the identity:

    tan(2θ) = 2/(cot θ − tan θ)

*Solution:*

In this case, we will work with the left side of the equation and simplify or rewrite until it equals the right side of the equation.

    tan(2θ) = (2 tan θ)/(1 − tan^2θ) Double-angle formula; = (2 tan θ(1/(tan θ)))/((1 − tan^2θ)(1/(tan θ))) Multiply by a term that results in desired numerator .; = 2/(1/(tan θ) − (tan^2θ)/(tan θ)); = 2/(cot θ − tan θ) Use reciprocal identity for 1/(tan θ).

Here is a case where the more complicated side of the initial equation appeared on the right, but we chose to work the left side. However, if we had chosen the left side to rewrite, we would have been working backwards to arrive at the equivalency. For example, suppose that we wanted to show

    (2tan θ)/(1 − tan^2θ) = 2/(cot θ − tan θ)

Let’s work on the right side.

    2/(cot θ − tan θ) = 2/(1/(tan θ) − tan θ)((tan θ)/(tan θ)); = (2 tan θ)/(1/(tan θ)(tan θ) − tan θ(tan θ)); = (2 tan θ)/(1 − tan^2θ)

When using the identities to simplify a trigonometric expression or solve a trigonometric equation, there are usually several paths to a desired result. There is no set rule as to what side should be manipulated. However, we should begin with the guidelines set forth earlier.

**Try It:**

*Problem:*

Verify the identity: cos(2θ)cos θ = cos^3θ − cos θ sin^2θ.

*Solution:*

cos(2θ)cos θ = (cos^2θ − sin^2θ)cos θ = cos^3θ − cos θsin^2θ

## Use Reduction Formulas to Simplify an Expression

The double-angle formulas can be used to derive the reduction formulas, which are formulas we can use to reduce the power of a given expression involving even powers of sine or cosine. They allow us to rewrite the even powers of sine or cosine in terms of the first power of cosine. These formulas are especially important in higher-level math courses, calculus in particular. Also called the power-reducing formulas, three identities are included and are easily derived from the double-angle formulas.

We can use two of the three double-angle formulas for cosine to derive the reduction formulas for sine and cosine. Let’s begin with cos(2θ) = 1 − 2 sin^2θ. Solve for sin^2θ:

    cos(2θ) = 1 − 2 sin^2θ; 2 sin^2θ = 1 − cos(2θ); sin^2θ = (1 − cos(2θ))/2

Next, we use the formula cos(2θ) = 2 cos^2θ − 1. Solve for cos^2θ:

    cos(2θ) = 2 cos^2θ − 1; 1 + cos(2θ) = 2 cos^2θ; (1 + cos(2θ))/2 = cos^2θ

The last reduction formula is derived by writing tangent in terms of sine and cosine:

    tan^2θ = (sin^2θ)/(cos^2θ); = ((1 − cos(2θ))/2)/((1 + cos(2θ))/2) Substitute the reduction formulas.; = ((1 − cos(2θ))/2)(2/(1 + cos(2θ))); = (1 − cos(2θ))/(1 + cos(2θ))

**Reduction Formulas:**

The reduction formulas are summarized as follows:

    sin^2θ = (1 − cos(2θ))/2

    cos^2θ = (1 + cos(2θ))/2

    tan^2θ = (1 − cos(2θ))/(1 + cos(2θ))

**Example 5.**

*Problem:*

Write an equivalent expression for cos^4x that does not involve any powers of sine or cosine greater than 1.

*Solution:*

We will apply the reduction formula for cosine twice.

    cos^4x = (cos^2x)^2; = ((1 + cos(2x))/2)^2 Substitute reduction formula for cos ^2x.; = 1/4(1 + 2cos(2x) + cos^2(2x)); = 1/4 + 1/2 cos(2x) + 1/4((1 + cos2(2x))/2) Substitute reduction formula for cos ^2x.; = 1/4 + 1/2 cos(2x) + 1/8 + 1/8 cos(4x); = 3/8 + 1/2 cos(2x) + 1/8 cos(4x)

The solution is found by using the reduction formula twice, as noted, and the perfect square formula from algebra.

**Example 6.**

*Problem:*

Use the power-reducing formulas to prove

    sin^3(2x) = [1/2 sin(2x)] [1 − cos(4x)]

*Solution:*

We will work on simplifying the left side of the equation:

    sin^3(2x) = [sin(2x)][sin^2(2x)]; = sin(2x)[(1 − cos(4x))/2] Substitute the power-reduction formula .; = sin(2x)(1/2)[1 − cos(4x)]; = 1/2[sin(2x)][1 − cos(4x)]

Note that in this example, we substituted

    (1 − cos(4x))/2

for sin^2(2x). The formula states

    sin^2θ = (1 − cos(2θ))/2

We let θ = 2x, so 2θ = 4x.

**Try It:**

*Problem:*

Use the power-reducing formulas to prove that 10 cos^4x = 15/4 + 5 cos(2x) + 5/4 cos(4x).

*Solution:*

10cos^4x = 10cos^4x = 10(cos^2x)^2; = 10[(1 + cos(2x))/2]^2 Substitute reduction formula for cos ^2x.; = 10/4[1 + 2cos(2x) + cos^2(2x)]; = 10/4 + 10/2cos(2x) + 10/4((1 + cos2(2x))/2) Substitute reduction formula for cos ^2x.; = 10/4 + 10/2cos(2x) + 10/8 + 10/8cos(4x); = 30/8 + 5cos(2x) + 10/8cos(4x); = 15/4 + 5cos(2x) + 5/4cos(4x)

## Using Half-Angle Formulas to Find Exact Values

The next set of identities is the set of half-angle formulas, which can be derived from the reduction formulas and we can use when we have an angle that is half the size of a special angle. If we replace θ with α/2, the half-angle formula for sine is found by simplifying the equation and solving for sin(α/2). Note that the half-angle formulas are preceded by a ± sign. This does not mean that both the positive and negative expressions are valid. Rather, it depends on the quadrant in which α/2 terminates.

The half-angle formula for sine is derived as follows:

    sin^2θ = (1 − cos(2θ))/2; sin^2(α/2) = (1 − cos(2 ⋅ α/2))/2; = (1 − cos α)/2; sin(α/2) = ± sqrt((1 − cos α)/2)

To derive the half-angle formula for cosine, we have

    cos^2θ = (1 + cos(2θ))/2; cos^2(α/2) = (1 + cos(2 ⋅ α/2))/2; = (1 + cos α)/2; cos(α/2) = ± sqrt((1 + cos α)/2)

For the tangent identity, we have

    tan^2θ = (1 − cos(2θ))/(1 + cos(2θ)); tan^2(α/2) = (1 − cos(2 ⋅ α/2))/(1 + cos(2 ⋅ α/2)); = (1 − cos α)/(1 + cos α); tan(α/2) = ± sqrt((1 − cos α)/(1 + cos α))

**Half-Angle Formulas:**

The half-angle formulas are as follows:

    sin(α/2) = ± sqrt((1 − cos α)/2)

    cos(α/2) = ± sqrt((1 + cos α)/2)

    tan(α/2) = ± sqrt((1 − cos α)/(1 + cos α)); = (sin α)/(1 + cos α); = (1 − cos α)/(sin α)

**Example 7.**

*Problem:*

Find sin(15^∘) using a half-angle formula.

*Solution:*

Since 15^∘ = (30^∘)/2, we use the half-angle formula for sine:

    sin (30^∘)/2 = sqrt((1 − cos30^∘)/2); = sqrt((1 − sqrt(3)/2)/2); = sqrt(((2 − sqrt(3))/2)/2); = sqrt((2 − sqrt(3))/4); = (sqrt(2 − sqrt(3)))/2

Notice that we used only the positive root because sin(15^o) is positive.

**How To:**

Given the tangent of an angle and the quadrant in which the angle lies, find the exact values of trigonometric functions of half of the angle.

1. Draw a triangle to represent the given information.
2. Determine the correct half-angle formula.
3. Substitute values into the formula based on the triangle.
4. Simplify.

**Example 8.**

*Problem:*

Given that tan α = 8/15 and α lies in quadrant III, find the exact value of the following:

1. ⓐ sin(α/2)
2. ⓑ cos(α/2)
3. ⓒ tan(α/2)

*Solution:*

Using the given information, we can draw the triangle shown in the figure. Using the Pythagorean Theorem, we find the hypotenuse to be 17. Therefore, we can calculate sin α = − 8/17 and cos α = − 15/17.

[Figure: Diagram of a triangle in the x,y-plane. The vertices are at the origin, (-15,0), and (-15,-8). The angle at the origin is alpha. The angle formed by the side (-15,-8) to (-15,0) forms a right angle with the x axis. The hypotenuse across from the right angle is length 17.]

1. ⓐBefore we start, we must remember that, if α is in quadrant III, then 180° < α < 270°, so 180°/2 < α/2 < 270°/2. This means that the terminal side of α/2 is in quadrant II, since 90° < α/2 < 135°.

 To find sin α/2, we begin by writing the half-angle formula for sine. Then we substitute the value of the cosine we found from the triangle in the figure and simplify.
 sin α/2 = ± sqrt((1 − cos α)/2); = ± sqrt((1 − (− 15/17))/2); = ± sqrt((32/17)/2); = ± sqrt(32/17 ⋅ 1/2); = ± sqrt(16/17); = ± 4/sqrt(17); = (4sqrt(17))/17
We choose the positive value of sin α/2 because the angle terminates in quadrant II and sine is positive in quadrant II.
2. ⓑ To find cos α/2, we will write the half-angle formula for cosine, substitute the value of the cosine we found from the triangle in the figure, and simplify.
 cos α/2 = ± sqrt((1 + cos α)/2); = ± sqrt((1 + (− 15/17))/2); = ± sqrt((2/17)/2); = ± sqrt(2/17 ⋅ 1/2); = ± sqrt(1/17); = − sqrt(17)/17
We choose the negative value of cos α/2 because the angle is in quadrant II because cosine is negative in quadrant II.
3. ⓒ To find tan α/2, we write the half-angle formula for tangent. Again, we substitute the value of the cosine we found from the triangle in the figure and simplify.
 tan α/2 = ± sqrt((1 − cos α)/(1 + cos α)); = ± sqrt((1 − (− 15/17))/(1 + (− 15/17))); = ± sqrt((32/17)/(2/17)); = ± sqrt(32/2); = − sqrt(16); = − 4
We choose the negative value of tan α/2 because α/2 lies in quadrant II, and tangent is negative in quadrant II.

**Try It:**

*Problem:*

Given that sin α = − 4/5 and α lies in quadrant IV, find the exact value of cos (α/2).

*Solution:*

− 2/sqrt(5)

**Example 9.**

*Problem:*

Now, we will return to the problem posed at the beginning of the section. A bicycle ramp is constructed for high-level competition with an angle of θ formed by the ramp and the ground. Another ramp is to be constructed half as steep for novice competition. If tan θ = 5/3 for higher-level competition, what is the measurement of the angle for novice competition?

*Solution:*

Since the angle for novice competition measures half the steepness of the angle for the high-level competition, and tan θ = 5/3 for high-competition, we can find cos θ from the right triangle and the Pythagorean theorem so that we can use the half-angle identities. See the figure.

    3^2 + 5^2 = 34; c = sqrt(34)

[Figure: Image of a right triangle with sides 3, 5, and rad34. Rad 34 is the hypotenuse, and 3 is the base. The angle formed by the hypotenuse and base is theta. The angle between the side of length 3 and side of length 5 is a right angle.]

We see that cos θ = 3/sqrt(34) = (3sqrt(34))/34. We can use the half-angle formula for tangent: tan θ/2 = sqrt((1 − cos θ)/(1 + cos θ)). Since tan θ is in the first quadrant, so is tan θ/2. Thus,

    tan θ/2 = sqrt((1 − (3sqrt(34))/34)/(1 + (3sqrt(34))/34)); = sqrt(((34 − 3sqrt(34))/34)/((34 + 3sqrt(34))/34)); = sqrt((34 − 3sqrt(34))/(34 + 3sqrt(34))); ≈ 0.57

We can take the inverse tangent to find the angle: tan^(− 1)(0.57) ≈ 29.7^∘. So the angle of the ramp for novice competition is ≈ 29.7^∘.

## Key Equations

Double-angle formulas | sin(2θ) = 2sin θ cos θ; cos(2θ) = cos^2θ − sin^2θ; = 1 − 2sin^2θ; = 2cos^2θ − 1; tan(2θ) = (2tan θ)/(1 − tan^2θ)
Reduction formulas | sin^2θ = (1 − cos(2θ))/2; cos^2θ = (1 + cos(2θ))/2; tan^2θ = (1 − cos(2θ))/(1 + cos(2θ))
Half-angle formulas | sin α/2 = ± sqrt((1 − cos α)/2); cos α/2 = ± sqrt((1 + cos α)/2); tan α/2 = ± sqrt((1 − cos α)/(1 + cos α)); = (sin α)/(1 + cos α); = (1 − cos α)/(sin α)

## Key Concepts

- Double-angle identities are derived from the sum formulas of the fundamental trigonometric functions: sine, cosine, and tangent. See , , , and .
- Reduction formulas are especially useful in calculus, as they allow us to reduce the power of the trigonometric term. See and .
- Half-angle formulas allow us to find the value of trigonometric functions involving half-angles, whether the original angle is known or not. See , , and .
