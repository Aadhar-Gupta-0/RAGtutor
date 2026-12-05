# Precalculus 2e, Section 6.3: Inverse Trigonometric Functions

Chapter 6: Periodic Functions

In this section, you will:
- Understand and use the inverse sine, cosine, and tangent functions.
- Find the exact value of expressions involving the inverse sine, cosine, and tangent functions.
- Use a calculator to evaluate inverse trigonometric functions.
- Find exact values of composite functions with inverse trigonometric functions.

For any right triangle, given one other angle and the length of one side, we can figure out what the other angles and sides are. But what if we are given only two sides of a right triangle? We need a procedure that leads us from a ratio of sides to an angle. This is where the notion of an inverse to a trigonometric function comes into play. In this section, we will explore the inverse trigonometric functions.

## Understanding and Using the Inverse Sine, Cosine, and Tangent Functions

In order to use inverse trigonometric functions, we need to understand that an inverse trigonometric function “undoes” what the original trigonometric function “does,” as is the case with any other function and its inverse. In other words, the domain of the inverse function is the range of the original function, and vice versa, as summarized in the figure.

[Figure: A chart that says “Trig Functinos”, “Inverse Trig Functions”, “Domain: Measure of an angle”, “Domain: Ratio”, “Range: Ratio”, and “Range: Measure of an angle”.]

For example, if f(x) = sin x, then we would write f^(− 1)(x) = sin^(− 1)x. Be aware that sin^(− 1)x does not mean 1/sinx. The following examples illustrate the inverse trigonometric functions:

- Since sin (π/6) = 1/2, then π/6 = sin ^(− 1)(1/2).
- Since cos(π) = − 1, then π = cos^(− 1)(− 1).
- Since tan(π/4) = 1, then π/4 = tan^(− 1)(1).

In previous sections, we evaluated the trigonometric functions at various angles, but at times we need to know what angle would yield a specific sine, cosine, or tangent value. For this, we need inverse functions. Recall that, for a one-to-one function, if f(a) = b, then an inverse function would satisfy f^(− 1)(b) = a.

Bear in mind that the sine, cosine, and tangent functions are not one-to-one functions. The graph of each function would fail the horizontal line test. In fact, no periodic function can be one-to-one because each output in its range corresponds to at least one input in every period, and there are an infinite number of periods. As with other functions that are not one-to-one, we will need to restrict the domain of each function to yield a new function that is one-to-one. We choose a domain for each function that includes the number 0. the figure shows the graph of the sine function limited to [ − π/2,π/2] and the graph of the cosine function limited to [0,π].

[Figure: (a) Sine function on a restricted domain of [ − π/2,π/2]; (b) Cosine function on a restricted domain of [0,π] Two side-by-side graphs. The first graph, graph A, shows half of a period of the function sine of x. The second graph, graph B, shows half a period of the function cosine of x.]

the figure shows the graph of the tangent function limited to (− π/2,π/2).

[Figure: Tangent function on a restricted domain of (− π/2,π/2) A graph of one period of tangent of x, from -pi/2 to pi/2.]

These conventional choices for the restricted domain are somewhat arbitrary, but they have important, helpful characteristics. Each domain includes the origin and some positive values, and most importantly, each results in a one-to-one function that is invertible. The conventional choice for the restricted domain of the tangent function also has the useful property that it extends from one vertical asymptote to the next instead of being divided into two parts by an asymptote.

On these restricted domains, we can define the inverse trigonometric functions.

- The inverse sine function y = sin^(− 1)x means x = sin y. The inverse sine function is sometimes called the arcsine function, and notated arcsinx.

 y = sin^(− 1)x has domain [−1,1] and range [ − π/2,π/2]
- The inverse cosine function y = cos^(− 1)x means x = cos y. The inverse cosine function is sometimes called the arccosine function, and notated arccos x.

 y = cos^(− 1)x has domain [−1,1] and range [0,π]
- The inverse tangent function y = tan^(− 1)x means x = tan y. The inverse tangent function is sometimes called the arctangent function, and notated arctan x.

 y = tan^(− 1)x has domain (−∞,∞) and range (− π/2,π/2)

The graphs of the inverse functions are shown in the figure, the figure, and the figure. Notice that the output of each of these inverse functions is a number, an angle in radian measure. We see that sin^(− 1)x has domain [−1,1] and range [ − π/2,π/2], cos^(− 1)x has domain [−1,1] and range [0,π], and tan^(− 1)x has domain of all real numbers and range (− π/2,π/2). To find the domain and range of inverse trigonometric functions, switch the domain and range of the original functions. Each graph of the inverse trigonometric function is a reflection of the graph of the original function about the line y = x.

[Figure: The sine function and inverse sine (or arcsine) function A graph of the functions of sine of x and arc sine of x. There is a dotted line y=x between the two graphs, to show inverse nature of the two functions]

[Figure: The cosine function and inverse cosine (or arccosine) function A graph of the functions of cosine of x and arc cosine of x. There is a dotted line at y=x to show the inverse nature of the two functions.]

[Figure: The tangent function and inverse tangent (or arctangent) function A graph of the functions of tangent of x and arc tangent of x. There is a dotted line at y=x to show the inverse nature of the two functions.]

**Relations for Inverse Sine, Cosine, and Tangent Functions:**

For angles in the interval [ − π/2,π/2], if sin y = x, then sin^(− 1)x = y.

For angles in the interval [0,π], if cos y = x, then cos^(− 1)x = y.

For angles in the interval (− π/2,π/2), if tan y = x, then tan^(− 1)x = y.

**Example 1.**

*Problem:*

Given sin(5π/12) ≈ 0.96593, write a relation involving the inverse sine.

*Solution:*

Use the relation for the inverse sine. If sin y = x, then sin^(− 1)x = y.

In this problem, x = 0.96593, and y = 5π/12.

    sin^(− 1)(0.96593) ≈ 5π/12

**Try It:**

*Problem:*

Given cos(0.5) ≈ 0.8776, write a relation involving the inverse cosine.

*Solution:*

arccos(0.8776) ≈ 0.5

## Finding the Exact Value of Expressions Involving the Inverse Sine, Cosine, and Tangent Functions

Now that we can identify inverse functions, we will learn to evaluate them. For most values in their domains, we must evaluate the inverse trigonometric functions by using a calculator, interpolating from a table, or using some other numerical technique. Just as we did with the original trigonometric functions, we can give exact values for the inverse functions when we are using the special angles, specifically π/6 (30°), π/4 (45°), and π/3 (60°), and their reflections into other quadrants.

**How To:**

Given a “special” input value, evaluate an inverse trigonometric function.

1. Find angle x for which the original trigonometric function has an output equal to the given input for the inverse trigonometric function.
2. If x is not in the defined range of the inverse, find another angle y that is in the defined range and has the same sine, cosine, or tangent as x, depending on which corresponds to the given inverse function.

**Example 2.**

*Problem:*

Evaluate each of the following.

1. ⓐ sin ^(− 1)(1/2)
2. ⓑ sin ^(− 1)(− sqrt(2)/2)
3. ⓒ cos^(− 1)(− sqrt(3)/2)
4. ⓓ tan^(− 1)(1)

*Solution:*

1. ⓐ Evaluating sin^(− 1)(1/2) is the same as determining the angle that would have a sine value of 1/2. In other words, what angle x would satisfy sin(x) = 1/2? There are multiple values that would satisfy this relationship, such as π/6 and 5π/6, but we know we need the angle in the interval [ − π/2,π/2], so the answer will be sin^(− 1)(1/2) = π/6. Remember that the inverse is a function, so for each input, we will get exactly one output.
2. ⓑ To evaluate sin^(− 1)(− sqrt(2)/2), we know that 5π/4 and 7π/4 both have a sine value of − sqrt(2)/2, but neither is in the interval [ − π/2,π/2]. For that, we need the negative angle coterminal with 7π/4: sin ^(− 1)(− sqrt(2)/2) = − π/4.
3. ⓒTo evaluate cos^(− 1)(− sqrt(3)/2), we are looking for an angle in the interval [0,π] with a cosine value of − sqrt(3)/2. The angle that satisfies this is cos^(− 1)(− sqrt(3)/2) = 5π/6.
4. ⓓ Evaluating tan^(− 1)(1), we are looking for an angle in the interval (− π/2,π/2) with a tangent value of 1. The correct angle is tan^(− 1)(1) = π/4.

**Try It:**

*Problem:*

Evaluate each of the following.

1. ⓐ sin ^(−1)(−1)
2. ⓑ tan^(−1)(−1)
3. ⓒ cos^(−1)(−1)
4. ⓓ cos^(−1)(1/2)

*Solution:*

1. ⓐ− π/2;
2. ⓑ − π/4;
3. ⓒ π;
4. ⓓ π/3

## Using a Calculator to Evaluate Inverse Trigonometric Functions

To evaluate inverse trigonometric functions that do not involve the special angles discussed previously, we will need to use a calculator or other type of technology. Most scientific calculators and calculator-emulating applications have specific keys or buttons for the inverse sine, cosine, and tangent functions. These may be labeled, for example, SIN
 ^(−1), ARCSIN, or ASIN.

In the previous chapter, we worked with trigonometry on a right triangle to solve for the sides of a triangle given one side and an additional angle. Using the inverse trigonometric functions, we can solve for the angles of a right triangle given two sides, and we can use a calculator to find the values to several decimal places.

In these examples and exercises, the answers will be interpreted as angles and we will use θ as the independent variable. The value displayed on the calculator may be in degrees or radians, so be sure to set the mode appropriate to the application.

**Example 3.**

*Problem:*

Evaluate sin^(− 1)(0.97) using a calculator.

*Solution:*

Because the output of the inverse function is an angle, the calculator will give us a degree value if in degree mode and a radian value if in radian mode. Calculators also use the same domain restrictions on the angles as we are using.

In radian mode, sin^(− 1)(0.97) ≈ 1.3252. In degree mode, sin^(− 1)(0.97) ≈ 75.93°. Note that in calculus and beyond we will use radians in almost all cases.

**Try It:**

*Problem:*

Evaluate cos^(− 1)(− 0.4) using a calculator.

*Solution:*

1.9823 or 113.578°

**How To:**

Given two sides of a right triangle like the one shown in the figure, find an angle.

[Figure: An illustration of a right triangle with an angle theta. Adjacent to theta is the side a, opposite theta is the side p, and the hypoteneuse is side h.]

1. If one given side is the hypotenuse of length h and the side of length a adjacent to the desired angle is given, use the equation θ = cos^(− 1)(a/h).
2. If one given side is the hypotenuse of length h and the side of length p opposite to the desired angle is given, use the equation θ = sin^(− 1)(p/h).
3. If the two legs (the sides adjacent to the right angle) are given, then use the equation θ = tan^(− 1)(p/a).

**Example 4.**

*Problem:*

Solve the triangle in the figure for the angle θ.

[Figure: An illustration of a right triangle with the angle theta. Adjacent to the angle theta is a side with a length of 9 and a hypoteneuse of length 12.]

*Solution:*

Because we know the hypotenuse and the side adjacent to the angle, it makes sense for us to use the cosine function.

    cos θ = 9/12; θ = cos^(− 1)(9/12) Apply definition of the inverse .; θ ≈ 0.7227 or about 41.4096° Evaluate .

**Try It:**

*Problem:*

Solve the triangle in the figure for the angle θ.

[Figure: An illustration of a right triangle with the angle theta. Opposite to the angle theta is a side with a length of 6 and a hypoteneuse of length 10.]

*Solution:*

sin^(−1)(0.6) = 36.87° = 0.6435 radians

## Finding Exact Values of Composite Functions with Inverse Trigonometric Functions

There are times when we need to compose a trigonometric function with an inverse trigonometric function. In these cases, we can usually find exact values for the resulting expressions without resorting to a calculator. Even when the input to the composite function is a variable or an expression, we can often find an expression for the output. To help sort out different cases, let f(x) and g(x) be two different trigonometric functions belonging to the set {sin(x),cos(x),tan(x)} and let f^(− 1)(y) and g^(− 1)(y) be their inverses.

### Evaluating Compositions of the Form f(f−1(y)) and f−1(f(x))

For any trigonometric function, f(f^(− 1)(y)) = y for all y in the proper domain for the given function. This follows from the definition of the inverse and from the fact that the range of f was defined to be identical to the domain of f^(− 1). However, we have to be a little more careful with expressions of the form f^(− 1)(f(x)).

**Compositions of a trigonometric function and its inverse:**

    sin(sin^(− 1)x) = x for − 1 ≤ x ≤ 1; cos(cos^(− 1)x) = x for − 1 ≤ x ≤ 1; tan(tan^(− 1)x) = x for − ∞ < x < ∞

    sin^(− 1)(sin x) = x only for − π/2 ≤ x ≤ π/2; cos^(− 1)(cos x) = x only for 0 ≤ x ≤ π; tan^(− 1)(tan x) = x only for − π/2 < x < π/2

**Q & A:**

Is it correct that sin^(− 1)(sin x) = x?

No. This equation is correct if x belongs to the restricted domain [ − π/2,π/2], but sine is defined for all real input values, and for x outside the restricted interval, the equation is not correct because its inverse always returns a value in [ − π/2,π/2]. The situation is similar for cosine and tangent and their inverses. For example, sin^(− 1)(sin(3π/4)) = π/4.

**How To:**

Given an expression of the form f−1(f(θ)) where f(θ) = sin θ, cos θ, or tan θ, evaluate.

1. If θ is in the restricted domain of f, then f^(− 1)(f(θ)) = θ.
2. If not, then find an angle ϕ within the restricted domain of f such that f(ϕ) = f(θ). Then f^(− 1)(f(θ)) = ϕ.

**Example 5.**

*Problem:*

Evaluate the following:

1. ⓐ sin^(− 1)(sin(π/3))
2. ⓑ sin^(− 1)(sin(2π/3))
3. ⓒ cos^(− 1)(cos(2π/3))
4. ⓓ cos^(− 1)(cos(− π/3))

*Solution:*

1. ⓐ π/3 is in [ − π/2,π/2], so sin^(− 1)(sin(π/3)) = π/3.
2. ⓑ 2π/3 is not in [ − π/2,π/2], but sin(2π/3) = sin(π/3), so sin^(− 1)(sin(2π/3)) = π/3.
3. ⓒ 2π/3 is in [0,π], so cos^(− 1)(cos(2π/3)) = 2π/3.
4. ⓓ − π/3 is not in [0,π], but cos(− π/3) = cos(π/3) because cosine is an even function.
 π/3 is in [0,π], so cos^(− 1)(cos(− π/3)) = π/3.

**Try It:**

*Problem:*

Evaluate tan^(− 1)(tan(π/8)) and tan^(− 1)(tan(11π/9)).

*Solution:*

π/8;2π/9

### Evaluating Compositions of the Form f−1(g(x))

Now that we can compose a trigonometric function with its inverse, we can explore how to evaluate a composition of a trigonometric function and the inverse of another trigonometric function. We will begin with compositions of the form f^(− 1)(g(x)). For special values of x, we can exactly evaluate the inner function and then the outer, inverse function. However, we can find a more general approach by considering the relation between the two acute angles of a right triangle where one is θ, making the other π/2 − θ. Consider the sine and cosine of each angle of the right triangle in the figure.

[Figure: Right triangle illustrating the cofunction relationships An illustration of a right triangle with angles theta and pi/2 - theta. Opposite the angle theta and adjacent the angle pi/2-theta is the side a. Adjacent the angle theta and opposite the angle pi/2 - theta is the side b. The hypoteneuse is labeled c.]

Because cos θ = b/c = sin(π/2 − θ), we have sin^(− 1)(cos θ) = π/2 − θ if 0 ≤ θ ≤ π. If θ is not in this domain, then we need to find another angle that has the same cosine as θ and does belong to the restricted domain; we then subtract this angle from π/2. Similarly, sin θ = a/c = cos(π/2 − θ), so cos^(− 1)(sin θ) = π/2 − θ if − π/2 ≤ θ ≤ π/2. These are just the function-cofunction relationships presented in another way.

**How To:**

Given functions of the form sin^(− 1)(cos x) and cos^(− 1)(sin x), evaluate them.

1. If x is in [0,π], then sin^(− 1)(cos x) = π/2 − x.
2. If x is not in [0,π], then find another angle y in [0,π] such that cos y = cos x.
 sin^(− 1)(cos x) = π/2 − y
3. If x is in [ − π/2,π/2], then cos^(− 1)(sin x) = π/2 − x.
4. If x is not in [ − π/2,π/2], then find another angle y in [ − π/2,π/2] such that sin y = sin x.
 cos^(− 1)(sin x) = π/2 − y

**Example 6.**

*Problem:*

Evaluate sin^(− 1)(cos(13π/6))

1. ⓐby direct evaluation.
2. ⓑ by the method described previously.

*Solution:*

1. ⓐ Here, we can directly evaluate the inside of the composition.
 cos(13π/6) = cos(π/6 + 2π); = cos(π/6); = sqrt(3)/2 Now, we can evaluate the inverse function as we did earlier.
 sin^(− 1)(sqrt(3)/2) = π/3
2. ⓑ We have x = 13π/6 , y = π/6, and
 sin^(− 1)(cos(13π/6)) = π/2 − π/6; = π/3

**Try It:**

*Problem:*

Evaluate cos^(− 1)(sin(− 11π/4)).

*Solution:*

3π/4

### Evaluating Compositions of the Form f(g−1(x))

To evaluate compositions of the form f(g^(− 1)(x)), where f and g are any two of the functions sine, cosine, or tangent and x is any input in the domain of g^(− 1), we have exact formulas, such as sin(cos^(− 1)x) = sqrt(1 − x^2). When we need to use them, we can derive these formulas by using the trigonometric relations between the angles and sides of a right triangle, together with the use of Pythagoras’s relation between the lengths of the sides. We can use the Pythagorean identity, sin^2x + cos^2x = 1, to solve for one when given the other. We can also use the inverse trigonometric functions to find compositions involving algebraic expressions.

**Example 7.**

*Problem:*

Find an exact value for sin(cos^(− 1)(4/5)).

*Solution:*

Beginning with the inside, we can say there is some angle such that θ = cos^(− 1)(4/5), which means cos θ = 4/5, and we are looking for sin θ. We can use the Pythagorean identity to do this.

    sin^2θ + cos^2θ = 1 Use our known value for cosine .; sin^2θ + (4/5)^2 = 1 Solve for sine .; sin^2θ = 1 − 16/25; sin θ = ± sqrt(9/25) = ± 3/5

Since θ = cos^(− 1)(4/5) is in quadrant I, sin θ must be positive, so the solution is 3/5. See the figure.

[Figure: Right triangle illustrating that if cos θ = 4/5, then sin θ = 3/5 An illustration of a right triangle with an angle theta. Oppostie the angle theta is a side with length 3. Adjacent the angle theta is a side with length 4. The hypoteneuse has angle of length 5.]

We know that the inverse cosine always gives an angle on the interval [0,π], so we know that the sine of that angle must be positive; therefore sin(cos^(− 1)(4/5)) = sin θ = 3/5.

**Try It:**

*Problem:*

Evaluate cos(tan^(− 1)(5/12)).

*Solution:*

12/13

**Example 8.**

*Problem:*

Find an exact value for sin(tan^(− 1)(7/4)).

*Solution:*

While we could use a similar technique as in , we will demonstrate a different technique here. From the inside, we know there is an angle such that tan θ = 7/4. We can envision this as the opposite and adjacent sides on a right triangle, as shown in the figure.

[Figure: A right triangle with two sides known An illustration of a right triangle with angle theta. Adjacent the angle theta is a side with length 4. Opposite the angle theta is a side with length 7.]

Using the Pythagorean Theorem, we can find the hypotenuse of this triangle.

    4^2 + 7^2 = hypotenuse ^2; hypotenuse = sqrt(65)

Now, we can evaluate the sine of the angle as the opposite side divided by the hypotenuse.

    sin θ = 7/sqrt(65)

This gives us our desired composition.

    sin(tan^(− 1)(7/4)) = sin θ; = 7/sqrt(65); = (7sqrt(65))/65

**Try It:**

*Problem:*

Evaluate cos(sin^(− 1)(7/9)).

*Solution:*

(4sqrt(2))/9

**Example 9.**

*Problem:*

Find a simplified expression for cos(sin^(− 1)(x/3)) for − 3 ≤ x ≤ 3.

*Solution:*

We know there is an angle θ such that sin θ = x/3.

    sin^2θ + cos^2θ = 1 Use the Pythagorean Theorem .; (x/3)^2 + cos^2θ = 1 Solve for cosine .; cos^2θ = 1 − (x^2)/9; cosθ = ± sqrt((9 − x^2)/9) = ± sqrt(9 − x^2)/3

Because we know that the inverse sine must give an angle on the interval [ − π/2,π/2], we can deduce that the cosine of that angle must be positive.

    cos(sin^(− 1)(x/3)) = sqrt(9 − x^2)/3

**Try It:**

*Problem:*

Find a simplified expression for sin(tan^(− 1)(4x)) for − 1/4 ≤ x ≤ 1/4.

*Solution:*

4x/sqrt(16x^2 + 1)

## Key Concepts

- An inverse function is one that “undoes” another function. The domain of an inverse function is the range of the original function and the range of an inverse function is the domain of the original function.
- Because the trigonometric functions are not one-to-one on their natural domains, inverse trigonometric functions are defined for restricted domains.
- For any trigonometric function f(x), if x = f^(− 1)(y), then f(x) = y. However, f(x) = y only implies x = f^(− 1)(y) if x is in the restricted domain of f. See .
- Special angles are the outputs of inverse trigonometric functions for special input values; for example, π/4 = tan^(− 1)(1) and π/6 = sin^(− 1)(1/2). See .
- A calculator will return an angle within the restricted domain of the original trigonometric function. See .
- Inverse functions allow us to find an angle when given two sides of a right triangle. See .
- In function composition, if the inside function is an inverse trigonometric function, then there are exact expressions; for example, sin(cos^(− 1)(x)) = sqrt(1 − x^2). See .
- If the inside function is a trigonometric function, then the only possible combinations are sin^(− 1)(cos x) = π/2 − x if 0 ≤ x ≤ π and cos^(− 1)(sin x) = π/2 − x if − π/2 ≤ x ≤ π/2. See and .
- When evaluating the composition of a trigonometric function with an inverse trigonometric function, draw a reference triangle to assist in determining the ratio of sides that represents the output of the trigonometric function. See .
- When evaluating the composition of a trigonometric function with an inverse trigonometric function, you may use trig identities to assist in determining the ratio of sides. See .
