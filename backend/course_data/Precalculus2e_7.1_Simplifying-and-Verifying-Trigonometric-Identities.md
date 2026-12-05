# Precalculus 2e, Section 7.1: Simplifying and Verifying Trigonometric Identities

Chapter 7: Trigonometric Identities and Equations

In this section, you will:
- Verify the fundamental trigonometric identities.
- Simplify trigonometric expressions using algebra and the identities.

[Figure: International passports and travel documents Photo of international passports.]

In espionage movies, we see international spies with multiple passports, each claiming a different identity. However, we know that each of those passports represents the same person. The trigonometric identities act in a similar manner to multiple passports—there are many ways to represent the same trigonometric expression. Just as a spy will choose an Italian passport when traveling to Italy, we choose the identity that applies to the given scenario when solving a trigonometric equation.

In this section, we will begin an examination of the fundamental trigonometric identities, including how we can verify them and how we can use them to simplify trigonometric expressions.

## Verifying the Fundamental Trigonometric Identities

Identities enable us to simplify complicated expressions. They are the basic tools of trigonometry used in solving trigonometric equations, just as factoring, finding common denominators, and using special formulas are the basic tools of solving algebraic equations. In fact, we use algebraic techniques constantly to simplify trigonometric expressions. Basic properties and formulas of algebra, such as the difference of squares formula and the perfect squares formula, will simplify the work involved with trigonometric expressions and equations. We already know that all of the trigonometric functions are related because they all are defined in terms of the unit circle. Consequently, any trigonometric identity can be written in many ways.

To verify the trigonometric identities, we usually start with the more complicated side of the equation and essentially rewrite the expression until it has been transformed into the same expression as the other side of the equation. Sometimes we have to factor expressions, expand expressions, find common denominators, or use other algebraic strategies to obtain the desired result. In this first section, we will work with the fundamental identities: the Pythagorean Identities, the even-odd identities, the reciprocal identities, and the quotient identities.

We will begin with the Pythagorean Identities (see the table), which are equations involving trigonometric functions based on the properties of a right triangle. We have already seen and used the first of these identifies, but now we will also use additional identities.

Pythagorean Identities
sin^2θ + cos^2θ = 1 | 1 + cot^2θ = csc^2θ | 1 + tan^2θ = sec^2θ

The second and third identities can be obtained by manipulating the first. The identity 1 + cot^2θ = csc^2θ is found by rewriting the left side of the equation in terms of sine and cosine.

Prove: 1 + cot^2θ = csc^2θ

    1 + cot^2θ = (1 + (cos^2θ)/(sin^2θ)) Rewrite the left side .; = ((sin^2θ)/(sin^2θ)) + ((cos^2θ)/(sin^2θ)) Write both terms with the common denominator .; = (sin^2θ + cos^2θ)/(sin^2θ); = 1/(sin^2θ); = csc^2θ

Similarly, 1 + tan^2θ = sec^2θ can be obtained by rewriting the left side of this identity in terms of sine and cosine. This gives

    1 + tan^2θ = 1 + ((sin θ)/(cos θ))^2 Rewrite left side .; = ((cos θ)/(cos θ))^2 + ((sin θ)/(cos θ))^2 Write both terms with the common denominator .; = (cos^2 θ + sin^2 θ)/(cos^2 θ); = 1/(cos^2 θ); = sec^2 θ

The next set of fundamental identities is the set of even-odd identities. The even-odd identities relate the value of a trigonometric function at a given angle to the value of the function at the opposite angle and determine whether the identity is odd or even. (See the table).

Even-Odd Identities
tan(− θ) = − tan θ; cot(− θ) = − cot θ | sin(− θ) = − sin θ; csc(− θ) = − csc θ | cos(− θ) = cos θ; sec(− θ) = sec θ

Recall that an odd function is one in which f(−x)= −f(x) for all x in the domain of f. The sine function is an odd function because sin(− θ) = − sin θ. The graph of an odd function is symmetric about the origin. For example, consider corresponding inputs of π/2 and − π/2. The output of sin(π/2) is opposite the output of sin(− π/2). Thus,

    sin(π/2) = 1; and; sin(− π/2) = − sin(π/2); = − 1

This is shown in the figure.

[Figure: Graph of y = sin θ Graph of y=sin(theta) from -2pi to 2pi, showing in particular that it is symmetric about the origin. Points given are (pi/2, 1) and (-pi/2, -1).]

Recall that an even function is one in which

    f(− x) = f(x) for all x in the domain of f

The graph of an even function is symmetric about the y-axis. The cosine function is an even function because cos(− θ) = cos θ.
For example, consider corresponding inputs π/4 and − π/4. The output of cos(π/4) is the same as the output of cos(− π/4). Thus,

    cos(− π/4) = cos(π/4); ≈ 0.707

See the figure.

[Figure: Graph of y = cos θ Graph of y=cos(theta) from -2pi to 2pi, showing in particular that it is symmetric about the y-axis. Points given are (-pi/4, .707) and (pi/4, .707).]

For all θ in the domain of the sine and cosine functions, respectively, we can state the following:

- Since sin(−θ) = −sin θ, sine is an odd function.
- Since, cos(−θ) = cos θ, cosine is an even function.

The other even-odd identities follow from the even and odd nature of the sine and cosine functions. For example, consider the tangent identity, tan(−θ) = −tan θ. We can interpret the tangent of a negative angle as tan(−θ) = (sin(− θ))/(cos(−θ)) = (− sin θ)/(cos θ) = − tan θ. Tangent is therefore an odd function, which means that tan(− θ) = − tan(θ) for all θ in the domain of the tangent function.

The cotangent identity, cot(− θ) = − cot θ, also follows from the sine and cosine identities. We can interpret the cotangent of a negative angle as cot(− θ) = (cos(− θ))/(sin(− θ)) = (cos θ)/(− sin θ) = − cot θ. Cotangent is therefore an odd function, which means that cot(− θ) = − cot(θ) for all θ in the domain of the cotangent function.

The cosecant function is the reciprocal of the sine function, which means that the cosecant of a negative angle will be interpreted as csc(− θ) = 1/(sin(− θ)) = 1/(− sin θ) = − csc θ. The cosecant function is therefore odd.

Finally, the secant function is the reciprocal of the cosine function, and the secant of a negative angle is interpreted as sec(− θ) = 1/(cos(− θ)) = 1/(cos θ) = sec θ. The secant function is therefore even.

To sum up, only two of the trigonometric functions, cosine and secant, are even. The other four functions are odd, verifying the even-odd identities.

The next set of fundamental identities is the set of reciprocal identities, which, as their name implies, relate trigonometric functions that are reciprocals of each other. See .

Reciprocal Identities
sin θ = 1/(csc θ) | csc θ = 1/(sin θ)
cos θ = 1/(sec θ) | sec θ = 1/(cos θ)
tan θ = 1/(cot θ) | cot θ = 1/(tan θ)

The final set of identities is the set of quotient identities, which define relationships among certain trigonometric functions and can be very helpful in verifying other identities. See .

Quotient Identities
tan θ = (sin θ)/(cos θ) | cot θ = (cos θ)/(sin θ)

The reciprocal and quotient identities are derived from the definitions of the basic trigonometric functions.

**Summarizing Trigonometric Identities:**

The Pythagorean Identities are based on the properties of a right triangle.

    cos^2θ + sin^2θ = 1

    1 + cot^2θ = csc^2θ

    1 + tan^2θ = sec^2θ

The even-odd identities relate the value of a trigonometric function at a given angle to the value of the function at the opposite angle.

    tan(− θ) = − tan θ

    cot(− θ) = − cot θ

    sin(− θ) = − sin θ

    csc(− θ) = − csc θ

    cos(− θ) = cos θ

    sec(− θ) = sec θ

The reciprocal identities define reciprocals of the trigonometric functions.

    sin θ = 1/(csc θ)

    cos θ = 1/(sec θ)

    tan θ = 1/(cot θ)

    csc θ = 1/(sin θ)

    sec θ = 1/(cos θ)

    cot θ = 1/(tan θ)

The quotient identities define the relationship among the trigonometric functions.

    tan θ = (sin θ)/(cos θ)

    cot θ = (cos θ)/(sin θ)

**Example 1.**

*Problem:*

Graph both sides of the identity cot θ = 1/(tan θ). In other words, on the graphing calculator, graph y = cot θ and y = 1/(tan θ).

*Solution:*

See the figure.

[Figure: Graph of y = cot(theta) and y=1/tan(theta) from -2pi to 2pi. They are the same!]

We see only one graph because both expressions generate the same image. One is on top of the other. This is a good way to confirm an identity verified with analytical means. If both expressions give the same graph, then they are most likely identities.

**How To:**

Given a trigonometric identity, verify that it is true.

1. Work on one side of the equation. It is usually better to start with the more complex side, as it is easier to simplify than to build.
2. Look for opportunities to factor expressions, square a binomial, or add fractions.
3. Noting which functions are in the final expression, look for opportunities to use the identities and make the proper substitutions.
4. If these steps do not yield the desired result, try converting all terms to sines and cosines.

**Example 2.**

*Problem:*

Verify tan θcos θ = sin θ.

*Solution:*

We will start on the left side, as it is the more complicated side:

    tan θcos θ = ((sin θ)/(cos θ))cos θ; = ((sin θ)/(cos θ))cos θ; = sin θ

This identity was fairly simple to verify, as it only required writing tan θ in terms of sin θ and cos θ.

**Try It:**

*Problem:*

Verify the identity csc θcos θtan θ = 1.

*Solution:*

    csc θcos θtan θ = (1/(sin θ))cos θ((sin θ)/(cos θ)); = (cos θ)/(sin θ)((sin θ)/(cos θ)); = (sin θcos θ)/(sin θcos θ); = 1

**Example 3.**

*Problem:*

Verify the following equivalency using the even-odd identities:

    (1 + sin x)[1 + sin(− x)] = cos^2x

*Solution:*

Working on the left side of the equation, we have

    (1 + sin x)[1 + sin(−x)] = (1 + sin x)(1 − sin x) Since sin(− x)= − sin x; = 1 − sin^2x Difference of squares; = cos^2x cos ^2x = 1 − sin^2x

**Example 4.**

*Problem:*

Verify the identity (sec^2θ − 1)/(sec^2θ) = sin^2θ

*Solution:*

As the left side is more complicated, let’s begin there.

    (sec^2θ − 1)/(sec^2θ) = ((tan^2θ + 1) − 1)/(sec^2θ) sec ^2θ = tan^2θ + 1; = (tan^2θ)/(sec^2θ); = tan^2θ(1/(sec^2θ)); = tan^2θ(cos^2θ) cos^2θ = 1/(sec^2θ); = ((sin^2θ)/(cos^2θ))(cos^2θ) tan ^2θ = (sin^2θ)/(cos^2θ); = ((sin^2θ)/(cos^2θ))(cos^2θ); = sin^2θ

There is more than one way to verify an identity. Here is another possibility. Again, we can start with the left side.

    (sec^2θ − 1)/(sec^2θ) = (sec^2θ)/(sec^2θ) − 1/(sec^2θ); = 1 − cos^2θ; = sin^2θ

In the first method, we used the identity sec^2θ = tan^2θ + 1 and continued to simplify. In the second method, we split the fraction, putting both terms in the numerator over the common denominator. This problem illustrates that there are multiple ways we can verify an identity. Employing some creativity can sometimes simplify a procedure. As long as the substitutions are correct, the answer will be the same.

**Try It:**

*Problem:*

Show that (cot θ)/(csc θ) = cos θ.

*Solution:*

    (cot θ)/(csc θ) = ((cos θ)/(sin θ))/(1/(sin θ)); = (cos θ)/(sin θ) ⋅ (sin θ)/1; = cos θ

**Example 5.**

*Problem:*

Create an identity for the expression 2tan θsec θ by rewriting strictly in terms of sine.

*Solution:*

There are a number of ways to begin, but here we will use the quotient and reciprocal identities to rewrite the expression:

    2 tan θsec θ = 2((sin θ)/(cos θ))(1/(cos θ)); = (2 sin θ)/(cos^2θ); = (2 sin θ)/(1 − sin^2θ) Substitute 1 − sin^2 θ for cos^2 θ

Thus,

    2tan θsec θ = (2 sin θ)/(1 − sin^2 θ)

**Example 6.**

*Problem:*

Verify the identity:

    (sin^2(− θ) − cos^2(− θ))/(sin(− θ) − cos(− θ)) = cos θ − sin θ

*Solution:*

Let’s start with the left side and simplify:

    (sin^2(− θ) − cos^2(− θ))/(sin(− θ) − cos(− θ)) = ([sin(− θ)]^2 − [cos(− θ)]^2)/(sin(− θ) − cos(− θ)); = ((−sin θ)^2 − (cos θ)^2)/(− sin θ − cos θ) sin(−x) = − sin x and cos(−x) = cos x; = ((sin θ)^2 − (cos θ)^2)/(− sin θ − cos θ) Difference of squares; = ((sin θ − cos θ)(sin θ + cos θ))/(− (sin θ + cos θ)); = ((sin θ − cos θ)(sin θ + cos θ))/(− (sin θ + cos θ)); = cos θ − sin θ

**Try It:**

*Problem:*

Verify the identity (sin^2θ − 1)/(tan θsin θ − tan θ) = (sin θ + 1)/(tan θ).

*Solution:*

(sin^2θ − 1)/(tan θsin θ − tan θ) = ((sin θ + 1)(sin θ − 1))/(tan θ(sin θ − 1)); = (sin θ + 1)/(tan θ)

**Example 7.**

*Problem:*

Verify the identity: (1 − cos^2x)(1 + cot^2x) = 1.

*Solution:*

We will work on the left side of the equation.

    (1 − cos^2x)(1 + cot^2x) = (1 − cos^2x)(1 + (cos^2x)/(sin^2x)); = (1 − cos^2x)((sin^2x)/(sin^2x) + (cos^2x)/(sin^2x)) Find the common denominator .; = (1 − cos^2x)((sin^2x + cos^2x)/(sin^2x)); = (sin^2x)(1/(sin^2x)); = 1

## Using Algebra to Simplify Trigonometric Expressions

We have seen that algebra is very important in verifying trigonometric identities, but it is just as critical in simplifying trigonometric expressions before solving. Being familiar with the basic properties and formulas of algebra, such as the difference of squares formula, the perfect square formula, or substitution, will simplify the work involved with trigonometric expressions and equations.

For example, the equation (sin x + 1)(sin x − 1) = 0 resembles the equation (x + 1)(x − 1) = 0, which uses the factored form of the difference of squares. Using algebra makes finding a solution straightforward and familiar. We can set each factor equal to zero and solve. This is one example of recognizing algebraic patterns in trigonometric expressions or equations.

Another example is the difference of squares formula, a^2 − b^2 = (a − b)(a + b), which is widely used in many areas other than mathematics, such as engineering, architecture, and physics. We can also create our own identities by continually expanding an expression and making the appropriate substitutions. Using algebraic properties and formulas makes many trigonometric equations easier to understand and solve.

**Example 8.**

*Problem:*

Write the following trigonometric expression as an algebraic expression: 2cos^2θ + cos θ − 1.

*Solution:*

Notice that the pattern displayed has the same form as a standard quadratic expression, ax^2 + bx + c. Letting cos θ = x, we can rewrite the expression as follows:

    2x^2 + x − 1

This expression can be factored as (2x − 1)(x + 1). If it were set equal to zero and we wanted to solve the equation, we would use the zero factor property and solve each factor for x. At this point, we would replace x with cos θ and solve for θ.

**Example 9.**

*Problem:*

Rewrite the trigonometric expression: 4 cos^2θ − 1.

*Solution:*

Notice that both the coefficient and the trigonometric expression in the first term are squared, and the square of the number 1 is 1. This is the difference of squares. Thus,

    4 cos^2θ − 1 = (2 cos θ)^2 − 1; = (2 cos θ − 1)(2 cos θ + 1)

If this expression were written in the form of an equation set equal to zero, we could solve each factor using the zero factor property. We could also use substitution like we did in the previous problem and let cos θ = x, rewrite the expression as 4x^2 − 1, and factor (2x − 1)(2x + 1). Then replace x with cos θ and solve for the angle.

**Try It:**

*Problem:*

Rewrite the trigonometric expression: 25 − 9 sin^2 θ.

*Solution:*

This is a difference of squares formula: 25 − 9 sin^2 θ = (5 − 3 sin θ)(5 + 3 sin θ).

**Example 10.**

*Problem:*

Simplify the expression by rewriting and using identities:

    csc^2θ − cot^2θ

*Solution:*

We can start with the Pythagorean identity.

    1 + cot^2θ = csc^2θ

Now we can simplify by substituting 1 + cot^2θ for csc^2θ. We have

    csc^2θ − cot^2θ = 1 + cot^2θ − cot^2θ; = 1

**Try It:**

*Problem:*

Use algebraic techniques to verify the identity: (cos θ)/(1 + sin θ) = (1 − sin θ)/(cos θ).

(Hint: Multiply the numerator and denominator on the left side by 1 − sin θ.)

*Solution:*

    (cos θ)/(1 + sin θ)((1 − sin θ)/(1 − sin θ)) = (cos θ(1 − sin θ))/(1 − sin^2θ); = (cos θ(1 − sin θ))/(cos^2θ); = (1 − sin θ)/(cos θ)

## Key Equations

Pythagorean Identities | sin^2θ + cos^2θ = 1; 1 + cot^2θ = csc^2θ; 1 + tan^2θ = sec^2θ
Even-odd identities | tan(− θ) = − tan θ; cot(− θ) = − cot θ; sin(− θ) = − sin θ; csc(− θ) = − csc θ; cos(− θ) = cos θ; sec(− θ) = sec θ
Reciprocal identities | sin θ = 1/(csc θ); cos θ = 1/(sec θ); tan θ = 1/(cot θ); csc θ = 1/(sin θ); sec θ = 1/(cos θ); cot θ = 1/(tan θ)
Quotient identities | tan θ = (sin θ)/(cos θ); cot θ = (cos θ)/(sin θ)

## Key Concepts

- There are multiple ways to represent a trigonometric expression. Verifying the identities illustrates how expressions can be rewritten to simplify a problem.
- Graphing both sides of an identity will verify it. See .
- Simplifying one side of the equation to equal the other side is another method for verifying an identity. See and .
- The approach to verifying an identity depends on the nature of the identity. It is often useful to begin on the more complex side of the equation. See .
- We can create an identity by simplifying an expression and then verifying it. See .
- Verifying an identity may involve algebra with the fundamental identities. See and .
- Algebraic techniques can be used to simplify trigonometric expressions. We use algebraic techniques throughout this text, as they consist of the fundamental rules of mathematics. See , , and .
